import '../models/car.model.js';
import LocalPackage from '../models/localPackage.model.js';
import TourPackage from '../models/tourPackage.model.js';
import { HTTP_STATUS } from '../constants/httpStatus.js';
import { sendResponse } from '../utils/ApiResponse.js';
import { sendError } from '../utils/ApiError.js';

const carPopulate = {
    path: 'availableCars.car',
    select: 'brand model category seatingCapacity transmission fuelType images isAvailable isDeleted',
};

const slugify = (value) =>
    String(value || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');

const filterAvailableCars = (pkg) => {
    const cars = (pkg.availableCars || []).filter(
        (entry) => entry.car && !entry.car.isDeleted && entry.car.isAvailable
    );
    return {
        ...pkg,
        availableCars: cars,
    };
};

const getStartingPrice = (packages) => {
    const prices = [];
    for (const pkg of packages) {
        for (const entry of pkg.availableCars || []) {
            const p = Number(entry.packagePrice);
            if (Number.isFinite(p) && p >= 0) {
                prices.push(p);
            }
        }
    }
    return prices.length > 0 ? Math.min(...prices) : null;
};

const splitDestinationNameAndRegion = (rawDestination, fallbackRegion = 'Odisha') => {
    const parts = String(rawDestination || '')
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);

    if (parts.length <= 1) {
        return {
            name: parts[0] || String(rawDestination || '').trim(),
            region: fallbackRegion,
        };
    }

    return {
        name: parts[0],
        region: parts.slice(1).join(', '),
    };
};

const buildDestinationsCatalog = async () => {
    const [rawTours, rawLocals] = await Promise.all([
        TourPackage.find({ isDeleted: false, isActive: true })
            .populate(carPopulate)
            .sort({ createdAt: -1 })
            .lean(),
        LocalPackage.find({ isDeleted: false, isActive: true })
            .populate(carPopulate)
            .sort({ createdAt: -1 })
            .lean(),
    ]);

    const tours = rawTours
        .map(filterAvailableCars)
        .filter((pkg) => pkg.availableCars.length > 0);

    const locals = rawLocals
        .map(filterAvailableCars)
        .filter((pkg) => pkg.availableCars.length > 0);

    const destinationMap = new Map();

    // 1. Group TourPackages by their authoritative destination field
    for (const tour of tours) {
        const rawDest = String(tour.destination || '').trim();
        if (!rawDest) continue;
        const slug = slugify(rawDest);
        if (!slug) continue;

        if (!destinationMap.has(slug)) {
            const { name, region } = splitDestinationNameAndRegion(rawDest);
            destinationMap.set(slug, {
                _id: slug,
                slug,
                name,
                region,
                fullDestination: rawDest,
                description: tour.description || '',
                image: tour.image || null,
                highlights: [
                    tour.duration ? `Tour duration: ${tour.duration}` : null,
                ].filter(Boolean),
                tourPackages: [],
                localPackages: [],
            });
        }

        const entry = destinationMap.get(slug);
        entry.tourPackages.push(tour);
        if (!entry.description && tour.description) {
            entry.description = tour.description;
        }
        if (!entry.image?.url && tour.image?.url) {
            entry.image = tour.image;
        }
    }

    // 2. Attach LocalPackages to matching destinations or expose as local destinations
    for (const local of locals) {
        const cleanName = String(local.packageName || '').trim();
        if (!cleanName) continue;

        // Check if this local package explicitly matches an existing tour destination
        let matchedEntry = null;
        const lowerName = cleanName.toLowerCase();
        for (const entry of destinationMap.values()) {
            const destNameLower = entry.name.toLowerCase();
            if (lowerName === destNameLower || lowerName.includes(destNameLower)) {
                matchedEntry = entry;
                break;
            }
        }

        if (matchedEntry) {
            matchedEntry.localPackages.push(local);
            continue;
        }

        const slug = slugify(cleanName);
        if (!slug) continue;

        if (!destinationMap.has(slug)) {
            const { name, region } = splitDestinationNameAndRegion(
                cleanName.replace(/\s+tour$/i, ''),
                'Sambalpur & Odisha'
            );
            destinationMap.set(slug, {
                _id: local._id,
                slug,
                name,
                region,
                fullDestination: cleanName,
                description: `Explore ${name} with a dedicated ${local.durationHours}-hour / ${local.includedKm} km chauffeur-driven local package.`,
                image: local.image || null,
                highlights: [
                    `${local.durationHours} Hours local sightseeing`,
                    `${local.includedKm} KM included`,
                ],
                tourPackages: [],
                localPackages: [],
            });
        }

        destinationMap.get(slug).localPackages.push(local);
    }

    return Array.from(destinationMap.values()).map((dest) => {
        const allPackages = [...dest.tourPackages, ...dest.localPackages];
        const primaryBookingPath = dest.localPackages[0]
            ? `/booking/local-package/${dest.localPackages[0]._id}`
            : dest.tourPackages[0]
              ? `/booking/tour-package/${dest.tourPackages[0]._id}`
              : null;

        return {
            _id: dest._id,
            slug: dest.slug,
            name: dest.name,
            region: dest.region,
            fullDestination: dest.fullDestination,
            description: dest.description,
            image: dest.image,
            highlights: dest.highlights,
            primaryBookingPath,
            startingPrice: getStartingPrice(allPackages),
            localStartingPrice: getStartingPrice(dest.localPackages),
            tourPackageCount: dest.tourPackages.length,
            localPackageCount: dest.localPackages.length,
            totalPackages: allPackages.length,
            tourPackages: dest.tourPackages,
            localPackages: dest.localPackages,
        };
    });
};

// PUBLIC: Get all destinations derived from active packages
export const getAllDestinations = async (_req, res, next) => {
    try {
        const catalog = await buildDestinationsCatalog();
        const destinations = catalog.map((item) => {
            const summary = { ...item };
            delete summary.tourPackages;
            delete summary.localPackages;
            return summary;
        });

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Destinations fetched successfully',
            { destinations }
        );
    } catch (error) {
        next(error);
    }
};

// PUBLIC: Get single destination by slug with its associated packages
export const getDestinationBySlug = async (req, res, next) => {
    try {
        const requestedSlug = slugify(req.params.slug);
        if (!requestedSlug) {
            return sendError(
                res,
                HTTP_STATUS.BAD_REQUEST,
                'Invalid destination slug'
            );
        }

        const catalog = await buildDestinationsCatalog();
        const match = catalog.find((item) => item.slug === requestedSlug);

        if (!match) {
            return sendError(
                res,
                HTTP_STATUS.NOT_FOUND,
                'Destination not found'
            );
        }

        const { tourPackages, localPackages, ...destination } = match;

        return sendResponse(
            res,
            HTTP_STATUS.OK,
            'Destination details fetched successfully',
            {
                destination,
                tourPackages,
                localPackages,
            }
        );
    } catch (error) {
        next(error);
    }
};
