/* calendar.js pulls in the vendored FullCalendar with a CommonJS require.
   Karma already loads that script, so the call only has to resolve. */
window.require = function (id) {
    'use strict';

    if (id === './fullcalendar.js' || id === './fullcalendar.min.css') {
        return {};
    }
    if (id === 'moment') {
        return window.moment;
    }
    throw new Error('Unexpected require: ' + id);
};
