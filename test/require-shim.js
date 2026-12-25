/*
 * calendar.js loads FullCalendar and Moment with CommonJS require().
 * The Karma page loads those scripts first; this shim resolves the same
 * modules so the directive can register without a bundler.
 */
(function (global) {
    'use strict';

    global.require = function (id) {
        if (id === 'moment') {
            return global.moment;
        }
        return {};
    };
}(window));
