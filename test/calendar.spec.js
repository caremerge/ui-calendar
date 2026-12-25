/*global beforeEach, afterEach, describe, it, inject, expect, module, spyOn, fullcalendar, angular, $*/
describe('uiCalendar', function () {
    'use strict';

    var scope, $compile, $locale, $controller, config, element, elementScope, fullCalendar;

    //Date Objects needed for event
    var date = new Date();
    var d = date.getDate();
    var m = date.getMonth();
    var y = date.getFullYear();

    beforeEach(module('ui.calendar'));
    beforeEach(inject(function (_$rootScope_, _$compile_, _$locale_,_$controller_,uiCalendarConfig) {
        scope = _$rootScope_.$new();
        $compile = _$compile_;
        $locale = _$locale_;
        $controller = _$controller_;
        config = uiCalendarConfig;

        // create an array of events, to pass into the directive.
        scope.events = [
          {title: 'All Day Event',start: new Date(y, m, 1),url: 'http://www.angularjs.org'},
          {title: 'Long Event',start: new Date(y, m, d - 5),end: new Date(y, m, d - 2)},
          {id: 999,title: 'Repeating Event',start: new Date(y, m, d - 3, 16, 0),allDay: false},
          {id: 999,title: 'Repeating Event',start: new Date(y, m, d + 4, 16, 0),allDay: true}];

        // create an array of events, to pass into the directive.
        scope.events2 = [
          {title: 'All Day Event 2',start: new Date(y, m, 1),url: 'http://www.atlantacarlocksmith.com'},
          {title: 'Long Event 2',start: new Date(y, m, d - 5),end: new Date(y, m, d - 2)},
          {id: 998,title: 'Repeating Event 2',start: new Date(y, m, d - 3, 16, 0),allDay: false},
          {id: 998,title: 'Repeating Event 2',start: new Date(y, m, d + 4, 16, 0),allDay: true}];
        //array to test equals occurance
        scope.events3 = [
          {title: 'All Day Event 3',start: new Date(y, m, 1),url: 'http://www.atlantacarlocksmith.com'},
          {title: 'Long Event 3',start: new Date(y, m, d - 5),end: new Date(y, m, d - 2)},
          {id: 998,title: 'Repeating Event 3',start: new Date(y, m, d - 3, 16, 0),allDay: false},
          {id: 998,title: 'Repeating Event 3',start: new Date(y, m, d + 4, 16, 0),allDay: true}];

        scope.calEventsExt = {
           color: '#f00',
           textColor: 'yellow',
           events: [
              {type:'party',title: 'Lunch',start: new Date(y, m, d, 12, 0),end: new Date(y, m, d, 14, 0),allDay: false},
              {type:'party',title: 'Lunch 2',start: new Date(y, m, d, 12, 0),end: new Date(y, m, d, 14, 0),allDay: false},
              {type:'party',title: 'Click for Google',start: new Date(y, m, 28),end: new Date(y, m, 29),url: 'http://google.com/'}
            ]
        };

        // create an array of events, to pass into the directive.
        scope.events4 = [{title: 'All Day Event 3',start: new Date(y, m, 1),url: 'http://www.yoyoyo.com'}];

        //event Sources array
        scope.eventSources = [scope.events,scope.events2]; //End of Events Array

        scope.addSource = function(source) {
          scope.eventSources.push(source);
        };

        scope.addChild = function(array) {
          array.push({
            title: 'Click for Google ' + scope.events.length,
            start: new Date(y, m, 28),
            end: new Date(y, m, 29),
            url: 'http://google.com/'
          });
        };

        scope.remove = function(array,index) {
          array.splice(index,1);
        };

        scope.uiConfig = {
          calendar:{
            height: 200,
            weekends: false,
            defaultView: 'month'
          }
        };

    }));

    describe('compiling this directive and checking for events inside the calendar', function () {

        beforeEach(function(){
            fullCalendar = spyOn($.fn, 'fullCalendar');
            element = $compile('<div ui-calendar="{{uiConfig.calendar}}" ng-model="eventSources"></div>')(scope);
            scope.$apply();
            elementScope = element.scope();
            elementScope.$digest();
        });

        /* test the calendar's initial setup */
        it('should set up the calendar with the correct options and events', function () {
            expect($.fn.fullCalendar.calls.mostRecent().args[0].eventSources[0].length).toBe(4);
            expect($.fn.fullCalendar.calls.mostRecent().args[0].eventSources[0][0].title).toBe('All Day Event');
            expect($.fn.fullCalendar.calls.mostRecent().args[0].eventSources[0][0].url).toBe('http://www.angularjs.org');
            expect($.fn.fullCalendar.calls.mostRecent().args[0].eventSources[1][0].url).toBe('http://www.atlantacarlocksmith.com');
            expect($.fn.fullCalendar.calls.mostRecent().args[0].eventSources[0][3].allDay).not.toBe(false);
            expect($.fn.fullCalendar.calls.mostRecent().args[0].height).toEqual(200);
            expect($.fn.fullCalendar.calls.mostRecent().args[0].weekends).toEqual(false);
        });
        /* Test to make sure that when an event is added to the calendar everything is updated with the new event. */
        it('should call its renderEvent method', function () {
            expect($.fn.fullCalendar.calls.mostRecent().args[0].eventSources[0].length).toEqual(4);
            expect($.fn.fullCalendar.calls.count()).toEqual(1);
            scope.addChild(scope.events);
            scope.$apply();
            expect($.fn.fullCalendar.calls.count()).toEqual(2);
            expect($.fn.fullCalendar.calls.mostRecent().args[0]).toEqual('renderEvent');
            scope.addChild(scope.events);
            scope.$apply();
            expect($.fn.fullCalendar.calls.count()).toEqual(3);
            expect($.fn.fullCalendar.calls.mostRecent().args[0]).toEqual('renderEvent');
        });
        /* Test to see if calendar is calling removeEvents when an event is removed */
        it('should remove the correct event from the event source.', function () {
            //remove an event from the scope.
            scope.remove(scope.events2,0);
            scope.$apply();
            //events should auto update inside the calendar.
            var fullCalendarParam = $.fn.fullCalendar.calls.mostRecent().args[0];
            var callCount = $.fn.fullCalendar.calls.count();
            expect(fullCalendarParam).toEqual('removeEvents');
            expect(callCount).toEqual(2);
            scope.remove(scope.events,0);
            scope.$apply();
            fullCalendarParam = $.fn.fullCalendar.calls.mostRecent().args[0];
            callCount = $.fn.fullCalendar.calls.count();
            expect(fullCalendarParam).toEqual('removeEvents');
            expect(callCount).toEqual(3);
        });
        /* Test to see if calendar is updating when a new eventSource is added. */
        it('should update the calendar if an eventSource is Added', function () {
            scope.addSource(scope.events4);
            scope.$apply();
            //eventSources should auto update inside the calendar.
            var fullCalendarParam = $.fn.fullCalendar.calls.mostRecent().args[0];
            expect(fullCalendarParam).toEqual('addEventSource');
        });
        /* Test to see if calendar is updating when an eventSource replaces another with an equal length. */
        it('should update the calendar if an eventSource has same length as prior eventSource', function () {
            //replace source with one that has the same length
            scope.eventSources.splice(1,1,scope.events3);
            scope.$apply();
            //eventSources should update inside the calendar
            var callCount =  $.fn.fullCalendar.calls.count();
            var fullCalendarParam = $.fn.fullCalendar.calls.mostRecent().args[0];
            expect(fullCalendarParam).toEqual('addEventSource');
            //fullcalendar has called 3 of its own events at this time. Remove, Add, and Rerender
            expect(callCount).toEqual(4);
            //remove an event to prove autobinding still works
            scope.remove(scope.events,0);
            scope.$apply();
            fullCalendarParam = $.fn.fullCalendar.calls.mostRecent().args[0];
            callCount =  $.fn.fullCalendar.calls.count();
            expect(fullCalendarParam).toEqual('removeEvents');
            expect(callCount).toEqual(5);
        });

        it('should work with extended event sources', function () {
            scope.eventSources.push(scope.calEventsExt);
            scope.$apply();
            var fullCalendarParam = $.fn.fullCalendar.calls.mostRecent().args[0];
            expect(fullCalendarParam).toEqual('addEventSource');
        });

        it('shoud refetch the whole calendar when source events are replaced', function () {
           scope.eventSources[0] = scope.events3;
           scope.$apply();
           var fullCalendarParam = $.fn.fullCalendar.calls.mostRecent().args[0];
           expect(fullCalendarParam).toEqual('addEventSource');
        });

        it('should make sure that if we just change the title of the event that it updates itself', function () {
            var originalEvent = angular.copy(scope.events[0]);
            $.fn.fullCalendar.and.callFake(function(method) {
              if (method === 'clientEvents') {
                return [ originalEvent ];
              }
            });
            scope.events[0].title = 'change title';
            scope.$apply();
            var fullCalendarParam = $.fn.fullCalendar.calls.mostRecent().args[0];
            var fullCalendarParam1  = $.fn.fullCalendar.calls.mostRecent().args[1];
            expect(fullCalendarParam).toEqual('updateEvent');
            expect(fullCalendarParam1).toEqual(originalEvent);
            // fullCalendar 'updateEvent' need an original Event Object
            expect(fullCalendarParam1).toBe(originalEvent);
        });

        it('should make sure that if the calendars options change then the fullcalendar method is called with the new options', function () {
            expect($.fn.fullCalendar.calls.mostRecent().args[0].weekends).toEqual(false);
            scope.uiConfig.calendar.weekends = true;
            scope.$apply();
            //3 because we are destroying the calendar as well.
            expect($.fn.fullCalendar.calls.count()).toEqual(3);
            expect($.fn.fullCalendar.calls.mostRecent().args[0].weekends).toEqual(true);
        });

    });

    describe('calendarCtrl changeWatcher functionality', function(){

        var calendar,
            calendarCtrl,
            sourcesChanged;

        function onFnAdd(source) {
            sourcesChanged = 'added';
        }

        function onFnRemove(source) {
            sourcesChanged = 'removed';
        }

        function onFnChanged(source) {
            sourcesChanged = 'changed';
        }

        beforeEach(function(){
          calendarCtrl = $controller('uiCalendarCtrl', {$scope: scope, $element: null});
          sourcesChanged = false;
          scope.$apply();
        });

        it('should make sure changeWatcher is initialized', function () {
          expect(calendarCtrl.changeWatcher).not.toBe(undefined);
        });

        it('should call the correct function when an event source is added or removed', function () {
          var sourceWatcher = calendarCtrl.changeWatcher(scope.eventSources,calendarCtrl.sourceFingerprint);
          expect(sourcesChanged).toBe(false);
          sourceWatcher.subscribe(scope);
          sourceWatcher.onAdded = onFnAdd;
          sourceWatcher.onRemoved = onFnRemove;
          sourceWatcher.onChanged = onFnChanged;
          scope.$apply();

          scope.eventSources.push(scope.events3);
          scope.$apply();
          expect(sourcesChanged).toBe('added');

          scope.eventSources[0] = scope.events4;
          scope.$apply();
          expect(sourcesChanged).toBe('added');

          scope.eventSources.splice(0,1);
          scope.$apply();
          expect(sourcesChanged).toBe('removed');
        });

        it('should call the correct function when a single event is added or removed', function () {
          var eventsWatcher = calendarCtrl.changeWatcher(calendarCtrl.allEvents,calendarCtrl.eventFingerprint);
          expect(sourcesChanged).toBe(false);
          eventsWatcher.subscribe(scope);
          eventsWatcher.onAdded = onFnAdd;
          eventsWatcher.onRemoved = onFnRemove;
          eventsWatcher.onChanged = onFnChanged;
          scope.$apply();
          scope.events2.push({id: 8,title: 'Repeating Event 2',start: new Date(y, m, d - 3, 16, 0),allDay: false});
          scope.$apply();
          expect(sourcesChanged).toBe('added');
          scope.events2.splice(0,1);
          scope.$apply();
          expect(sourcesChanged).toBe('removed');
          scope.events2[0].title = 'tester :)';
          scope.$apply();
          expect(sourcesChanged).toBe('changed');
        });

        it('should make sure the correct function is called when the calendarWatchEvent function is return variable is altered', function () {
          scope.testX = 0;

          scope.calendarWatchEvent = function(){
            return scope.testX;
          };

          var calendarCtrl2 = $controller('uiCalendarCtrl', {$scope: scope, $element: null});
          scope.$apply();

          var eventsWatcher = calendarCtrl2.changeWatcher(calendarCtrl2.allEvents,calendarCtrl2.eventFingerprint);
          expect(sourcesChanged).toBe(false);
          eventsWatcher.subscribe(scope);
          eventsWatcher.onAdded = onFnAdd;
          eventsWatcher.onRemoved = onFnRemove;
          eventsWatcher.onChanged = onFnChanged;
          scope.$apply();
          scope.testX++;
          scope.$apply();
          expect(sourcesChanged).toBe('changed');
        });

        it('should make sure that eventSources in extended form are tracked properly', function () {
          scope.testX = 0;
          scope.eventSources.push(scope.calEventsExt);
          var calendarCtrl2 = $controller('uiCalendarCtrl', {$scope: scope, $element: null});
          scope.$apply();
          var eventsWatcher = calendarCtrl2.changeWatcher(calendarCtrl2.allEvents,calendarCtrl2.eventFingerprint);
          expect(sourcesChanged).toBe(false);
          eventsWatcher.subscribe(scope);
          eventsWatcher.onAdded = onFnAdd;
          eventsWatcher.onRemoved = onFnRemove;
          eventsWatcher.onChanged = onFnChanged;
          scope.$apply();
          scope.calEventsExt.events[0].title = 'Brunch';
          scope.$apply();
          expect(sourcesChanged).toBe('changed');
          scope.calEventsExt.events[0].title = 'Brunch';
          scope.calEventsExt.events.push({type:'party',title: 'Bunch 2',start: new Date(y, m, d, 12, 0),end: new Date(y, m, d, 14, 0),allDay: false});
          scope.$apply();
          expect(sourcesChanged).toBe('added');
          scope.calEventsExt.events[0].title = 'Brunch';
          scope.calEventsExt.events.splice(0,1);
          scope.$apply();
          expect(sourcesChanged).toBe('removed');
        });
    });

    describe('Testing the ability to add calendars to the calendarConfig', function(){

         beforeEach(function(){
            spyOn($.fn, 'fullCalendar');
            expect(config.calendars.myCalendar).toBe(undefined);
            $compile('<div ui-calendar="{{uiConfig.calendar}}" calendar="myCalendar" ng-model="eventSources"></div>')(scope);
            scope.$apply();
         });

         it('should make sure the calendar sets the myCalendar object to the calendarConfig', function () {
            expect(config.calendars.myCalendar).not.toBe(undefined);
         });
    });

    describe('Local variable config testing and option overriding', function(){

        it('should set names for $locale by default', function() {
            spyOn($.fn, 'fullCalendar');
            $locale.DATETIME_FORMATS.MONTH[0] = 'enero';
            $compile('<div ui-calendar="{{uiConfig.calendar}}" ng-model="eventSources"></div>')(scope);
            scope.$apply();
            expect($.fn.fullCalendar.calls.mostRecent().args[0].monthNames[0]).toBe('enero');
        });

        it('should allow overriding names for $locale', function() {
          spyOn($.fn, 'fullCalendar');
          scope.uiConfig.calendar.monthNames = $locale.DATETIME_FORMATS.MONTH.slice();
          scope.uiConfig.calendar.monthNames[0] = 'custom name';
          $compile('<div ui-calendar="{{uiConfig.calendar}}" ng-model="eventSources"></div>')(scope);
          scope.$apply();
          expect($.fn.fullCalendar.calls.mostRecent().args[0].monthNames[0]).toBe('custom name');
        });

         /* Test to make sure header options can be overwritten */
        it('should overwrite default header options', function () {
            spyOn($.fn, 'fullCalendar');
            scope.uiConfig2 = {
              calendar:{
                header: {center: 'title'}
             }
            };
            $compile('<div ui-calendar="{{uiConfig2.calendar}}" ng-model="eventSources"></div>')(scope);
            scope.$apply();
            expect($.fn.fullCalendar.calls.mostRecent().args[0].hasOwnProperty('header')).toEqual(true);
            var header = $.fn.fullCalendar.calls.mostRecent().args[0].header;
            expect(header).toEqual({center: 'title'});
        });
    });

    describe('Describing calendarCtrl and its configurations functions', function(){

        var calendarCtrl;

        beforeEach(function(){
          calendarCtrl = $controller('uiCalendarCtrl', {$scope: scope, $element: null});
          scope.$apply();
        });

        it('should make sure that all config functions are called in an angular context', inject(function($rootScope){
            scope.uiConfig = {
                calendar:{
                    height: 200,
                    weekends: false,
                    defaultView: 'month'
                }
            };

            var keys = ['dayClick', 'eventClick', 'eventDrop', 'eventResize', 'eventMouseover'];
            angular.forEach(keys, function(key) {
                scope.uiConfig.calendar[key] = jasmine.createSpy().and.callFake(function(){
                   return key;
                });
            });

            var fullCalendarConfig = calendarCtrl.getFullCalendarConfig(scope.uiConfig.calendar, {});

            spyOn($rootScope,'$apply').and.callThrough();

            angular.forEach(keys, function(key){
                $rootScope.$apply.calls.reset();

                var fn = fullCalendarConfig[key];

                expect(fn()).toBe(key);
                expect($rootScope.$apply.calls.count()).toBe(1);
                expect(scope.uiConfig.calendar[key].calls.count()).toBe(1);

                expect($rootScope.$apply(function(){
                    expect($rootScope.$apply.calls.count()).toBe(2);
                    return fn();
                })).toBe(key);
                expect($rootScope.$apply.calls.count()).toBe(2);
                expect(scope.uiConfig.calendar[key].calls.count()).toBe(2);
            });
        }));
    });

    describe('untrusted event class and color text', function () {

        var fixedDate = new Date(2016, 5, 15, 10, 0, 0);
        var hits;
        var mounted;

        function attributeMarkup(marker) {
            return '"><img alt="' + marker + '" src="/missing-' + marker +
                '.png" onerror="window.__uiCalendarMarkupRan(this.getAttribute(\'alt\'))">';
        }

        function fired(markers) {
            return markers.filter(function (marker) {
                return hits.indexOf(marker) !== -1;
            });
        }

        function mount(sources, calendarOptions) {
            scope.eventSources = sources;
            scope.uiConfig = {
                calendar: angular.extend({
                    height: 500,
                    defaultDate: fixedDate
                }, calendarOptions || {})
            };
            var el = $compile(
                '<div style="width:960px;height:640px" ui-calendar="uiConfig.calendar" ng-model="eventSources"></div>'
            )(scope);
            angular.element(document.body).append(el);
            scope.$apply();
            mounted.push(el);
            return el;
        }

        function settle(el, token, done) {
            var started = new Date().getTime();
            var seenAt = null;

            (function poll() {
                var elapsed = new Date().getTime() - started;
                if (!seenAt && el.text().indexOf(token) !== -1) {
                    seenAt = new Date().getTime();
                }
                if ((seenAt && new Date().getTime() - seenAt > 500) || elapsed > 4000) {
                    done();
                } else {
                    setTimeout(poll, 25);
                }
            }());
        }

        beforeEach(function () {
            hits = [];
            mounted = [];
            window.__uiCalendarMarkupRan = function (marker) {
                hits.push(marker);
            };
        });

        afterEach(function () {
            window.__uiCalendarMarkupRan = angular.noop;
            mounted.forEach(function (el) {
                try {
                    el.fullCalendar('destroy');
                } catch (err) {}
                el.remove();
            });
        });

        it('does not run markup from event class names or colors in the month grid', function (done) {
            var markers = [
                'month-class',
                'month-class-list',
                'month-background',
                'month-border',
                'month-text',
                'month-color',
                'month-title',
                'month-url'
            ];
            var el = mount([
                [
                    {title: 'Planning session', start: fixedDate, allDay: true},
                    {title: 'class', start: fixedDate, allDay: true, className: attributeMarkup('month-class')},
                    {title: 'class list', start: fixedDate, allDay: true, className: [attributeMarkup('month-class-list')]},
                    {title: 'background', start: fixedDate, allDay: true, backgroundColor: attributeMarkup('month-background')},
                    {title: 'border', start: fixedDate, allDay: true, borderColor: attributeMarkup('month-border')},
                    {title: 'text', start: fixedDate, allDay: true, textColor: attributeMarkup('month-text')},
                    {title: 'color', start: fixedDate, allDay: true, color: attributeMarkup('month-color')},
                    {title: attributeMarkup('month-title'), url: attributeMarkup('month-url'), start: fixedDate, allDay: true}
                ]
            ], {defaultView: 'month'});

            settle(el, 'Planning session', function () {
                expect(el.text()).toContain('Planning session');
                expect(fired(markers)).toEqual([]);
                done();
            });
        });

        it('does not run markup from event class names or colors in the agenda grid', function (done) {
            var markers = ['agenda-class', 'agenda-class-list', 'agenda-background', 'agenda-border', 'agenda-text', 'agenda-color'];
            var el = mount([
                [
                    {title: 'Agenda planning', start: fixedDate, allDay: false},
                    {title: 'class', start: fixedDate, allDay: false, className: attributeMarkup('agenda-class')},
                    {title: 'class list', start: new Date(2016, 5, 15, 11, 0), allDay: false, className: [attributeMarkup('agenda-class-list')]},
                    {title: 'background', start: new Date(2016, 5, 15, 12, 0), allDay: false, backgroundColor: attributeMarkup('agenda-background')},
                    {title: 'border', start: new Date(2016, 5, 15, 13, 0), allDay: false, borderColor: attributeMarkup('agenda-border')},
                    {title: 'text', start: new Date(2016, 5, 15, 14, 0), allDay: false, textColor: attributeMarkup('agenda-text')},
                    {title: 'color', start: new Date(2016, 5, 15, 15, 0), allDay: false, color: attributeMarkup('agenda-color')}
                ]
            ], {defaultView: 'agendaWeek'});

            settle(el, 'Agenda planning', function () {
                expect(el.text()).toContain('Agenda planning');
                expect(fired(markers)).toEqual([]);
                done();
            });
        });

        it('does not run markup from class names or colors on an event source', function (done) {
            var markers = [
                'source-class',
                'source-class-list',
                'source-background',
                'source-border',
                'source-text',
                'source-color'
            ];
            var el = mount([
                {
                    events: [{title: 'Source planning', start: fixedDate, allDay: true}]
                },
                {
                    className: attributeMarkup('source-class'),
                    events: [{title: 'source class', start: fixedDate, allDay: true}]
                },
                {
                    className: [attributeMarkup('source-class-list')],
                    events: [{title: 'source class list', start: fixedDate, allDay: true}]
                },
                {
                    backgroundColor: attributeMarkup('source-background'),
                    events: [{title: 'source background', start: fixedDate, allDay: true}]
                },
                {
                    borderColor: attributeMarkup('source-border'),
                    events: [{title: 'source border', start: fixedDate, allDay: true}]
                },
                {
                    textColor: attributeMarkup('source-text'),
                    events: [{title: 'source text', start: fixedDate, allDay: true}]
                },
                {
                    color: attributeMarkup('source-color'),
                    events: [{title: 'source color', start: fixedDate, allDay: true}]
                }
            ], {defaultView: 'month'});

            settle(el, 'Source planning', function () {
                expect(el.text()).toContain('Source planning');
                expect(fired(markers)).toEqual([]);
                done();
            });
        });

        it('does not run markup when an event is added to the model', function (done) {
            var markers = ['added-class', 'added-color', 'added-background'];
            var events = [{title: 'Added planning', start: fixedDate, allDay: true}];
            var el = mount([events], {defaultView: 'month'});

            events.push({
                title: 'added class',
                start: fixedDate,
                allDay: true,
                className: attributeMarkup('added-class')
            });
            events.push({
                title: 'added color',
                start: fixedDate,
                allDay: true,
                color: attributeMarkup('added-color'),
                backgroundColor: attributeMarkup('added-background')
            });
            scope.$apply();

            settle(el, 'added class', function () {
                expect(el.text()).toContain('Added planning');
                expect(el.text()).toContain('added class');
                expect(fired(markers)).toEqual([]);
                done();
            });
        });

        it('does not run markup when an event source is added to the model', function (done) {
            var markers = ['added-source-class', 'added-source-background', 'added-source-color'];
            var el = mount([[{title: 'Added planning', start: fixedDate, allDay: true}]], {defaultView: 'month'});

            scope.eventSources.push({
                className: attributeMarkup('added-source-class'),
                events: [{title: 'added source class', start: fixedDate, allDay: true}]
            });
            scope.eventSources.push({
                backgroundColor: attributeMarkup('added-source-background'),
                events: [{title: 'added source background', start: fixedDate, allDay: true}]
            });
            scope.eventSources.push({
                color: attributeMarkup('added-source-color'),
                events: [{title: 'added source color', start: fixedDate, allDay: true}]
            });
            scope.$apply();

            settle(el, 'added source color', function () {
                expect(el.text()).toContain('Added planning');
                expect(el.text()).toContain('added source color');
                expect(fired(markers)).toEqual([]);
                done();
            });
        });

        it('does not run markup from class names or colors in a JSON event feed', function (done) {
            var markers = [
                'feed-class',
                'feed-class-list',
                'feed-background',
                'feed-border',
                'feed-text',
                'feed-color',
                'feed-title',
                'feed-url',
                'feed-source-class',
                'feed-source-color'
            ];
            var el = mount([
                {url: '/base/test/fixtures/styled-events.json'},
                {
                    url: '/base/test/fixtures/plain-event.json',
                    className: attributeMarkup('feed-source-class'),
                    color: attributeMarkup('feed-source-color')
                }
            ], {defaultView: 'month'});

            settle(el, 'Feed planning', function () {
                expect(el.text()).toContain('Feed planning');
                expect(el.text()).toContain('Plain feed');
                expect(fired(markers)).toEqual([]);
                done();
            });
        });

        it('keeps plain class names and colors on rendered events', function (done) {
            var el = mount([
                [
                    {title: 'Styled month', start: fixedDate, allDay: true, className: 'vip team-a',
                        backgroundColor: 'rgba(1, 2, 3, 0.5)', borderColor: '#336699', textColor: 'white'},
                    {title: 'Styled agenda', start: fixedDate, allDay: false, className: ['vip', 'team-b'],
                        color: 'hsl(120, 50%, 50%)'}
                ]
            ], {defaultView: 'agendaWeek'});

            settle(el, 'Styled agenda', function () {
                var allDay = el.find('.fc-event.team-a');
                var timed = el.find('.fc-event.team-b');
                expect(allDay.length).toBe(1);
                expect(allDay[0].style.backgroundColor).toBe('rgba(1, 2, 3, 0.5)');
                expect(allDay[0].style.borderColor).toBe('rgb(51, 102, 153)');
                expect(allDay[0].style.color).toBe('white');
                expect(timed.length).toBe(1);
                expect(timed.hasClass('vip')).toBe(true);
                expect(timed[0].style.backgroundColor).toBe('rgb(64, 191, 64)');
                done();
            });
        });

        it('drops color values that carry extra style declarations', function (done) {
            var el = mount([
                [
                    {title: 'Color planning', start: fixedDate, allDay: true, className: 'declared',
                        backgroundColor: 'red;background-image:url(/missing-declared.png)',
                        textColor: 'blue" data-extra="1'}
                ]
            ], {defaultView: 'month'});

            settle(el, 'Color planning', function () {
                var event = el.find('.fc-event.declared');
                expect(event.length).toBe(1);
                expect(event.attr('style') || '').not.toContain('background-image');
                expect(event.attr('style') || '').not.toContain('red');
                expect(event.attr('data-extra')).toBeUndefined();
                done();
            });
        });
    });

});
