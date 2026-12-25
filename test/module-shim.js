/*
 * calendar.js loads FullCalendar and Moment through CommonJS require().
 * Karma inserts those scripts before this file, so the test loader only
 * resolves the same modules the browser already evaluated.
 */
(function (root) {
    'use strict';

    root.require = function (id) {
        if (id === './fullcalendar.js' || id === './fullcalendar.min.css') {
            return {};
        }
        if (id === 'moment') {
            return root.moment;
        }
        throw new Error('unexpected require: ' + id);
    };
}(window));
