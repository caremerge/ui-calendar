module.exports = function (config) {
  config.set({
    basePath : '..',
    files : [
        'node_modules/jquery/dist/jquery.js',
        'node_modules/moment/moment.js',
        'node_modules/angular/angular.js',
        'node_modules/angular-mocks/angular-mocks.js',
        'src/fullcalendar.js',
        'test/support/cjs-shim.js',
        'src/calendar.js',
        'test/*.spec.js',
        { pattern: 'test/fixtures/*.json', included: false, served: true }
    ],

    singleRun : true,

    browsers : ['ChromeHeadless'],

    customLaunchers: {
      ChromeHeadless: {
        base: 'Chrome',
        flags: ['--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage']
      }
    },

    frameworks : ['jasmine'],

    reporters : ['progress'],

    browserNoActivityTimeout: 30000

  });
};
