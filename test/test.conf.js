// Contents of: config/karma.conf.js
module.exports = function (config) {
  config.set({
    basePath : '..',
    files : [
        'node_modules/jquery/dist/jquery.js',
        'node_modules/moment/moment.js',
        'node_modules/angular/angular.js',
        'node_modules/angular-mocks/angular-mocks.js',
        'src/fullcalendar.js',
        'test/module-shim.js',
        'src/calendar.js',
        'test/*.spec.js',
        { pattern : 'test/fixtures/**/*.json', included : false, served : true }
    ],

    singleRun : true,

    browsers : ['ChromeHeadlessNoSandbox'],

    customLaunchers : {
        ChromeHeadlessNoSandbox : {
            base : 'Chrome',
            flags : ['--headless', '--disable-gpu', '--no-sandbox']
        }
    },

    frameworks : ["jasmine"],

    preprocessors : {
        'src/calendar.js': 'coverage'
    },

    // test results reporter to use
    // possible values: 'dots', 'progress', 'junit'
    reporters : ['progress', 'coverage']

  });
};