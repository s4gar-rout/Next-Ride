import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, '..');
const clientRoot = path.resolve(serverRoot, '..', 'Client');

test('Server mounts /api/v1/destinations and separates tourPackages and localPackages', () => {
    const appSource = fs.readFileSync(path.join(serverRoot, 'app.js'), 'utf8');
    assert.match(appSource, /\/api\/v1\/destinations/);

    const controllerSource = fs.readFileSync(
        path.join(serverRoot, 'src', 'controllers', 'destination.controller.js'),
        'utf8'
    );
    assert.match(controllerSource, /export const getAllDestinations/);
    assert.match(controllerSource, /export const getDestinationBySlug/);
    assert.match(controllerSource, /tourPackages/);
    assert.match(controllerSource, /localPackages/);
});

test('Frontend DestinationsSection uses real destinations hook and links to /destinations/:slug', () => {
    const sectionSource = fs.readFileSync(
        path.join(clientRoot, 'src', 'features', 'home', 'components', 'DestinationsSection.jsx'),
        'utf8'
    );
    assert.match(sectionSource, /useDestinations/);
    assert.match(sectionSource, /\/destinations\/\$\{activeDestination\.slug\}/);
    assert.match(sectionSource, /EXPLORE DESTINATION/);
    assert.doesNotMatch(sectionSource, /useLocalPackages/);
});

test('Frontend provides /destinations and /destinations/:slug routes with DestinationDetails page', () => {
    const appSource = fs.readFileSync(path.join(clientRoot, 'src', 'App.jsx'), 'utf8');
    assert.match(appSource, /path="\/destinations"/);
    assert.match(appSource, /path="\/destinations\/:slug"/);

    const detailsSource = fs.readFileSync(
        path.join(clientRoot, 'src', 'features', 'destinations', 'pages', 'DestinationDetails.jsx'),
        'utf8'
    );
    assert.match(detailsSource, /Local Packages/);
    assert.match(detailsSource, /Tour Packages/);
    assert.match(detailsSource, /BACK TO DESTINATIONS/);
    assert.match(detailsSource, /\/booking\/local-package\//);
    assert.match(detailsSource, /\/booking\/tour-package\//);
});
