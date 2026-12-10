import '~/app';
import './directives/meeting';
import './directives/header-decisions';
import { BODY_TREATIES, BODY_NAMES } from '~/data/treaties';
import { formatSession } from '~/util/decisions';

    export { default as template } from './list.html'
    export default ['$scope', '$http', '$route', '$location', 'user', function($scope, $http, $route, $location, user) {

        var treaty        = null;
        var body          = $route.current.params.body.toUpperCase();
        var session       = parseInt($route.current.params.session);
        var sessionLabel  = formatSession(body, session);

        if(BODY_TREATIES[body]) treaty = { code : BODY_TREATIES[body] };

        if(!treaty) {
            $location.url('/').replace();
            return;
        }

        load();

        $scope.edit = edit;
        $scope.pad0 = pad;
        $scope.body = body;
        $scope.bodyName = BODY_NAMES[body] || body;
        $scope.session = session;
        $scope.sessionLabel = sessionLabel;
        $scope.canComment = canComment();
        $scope.$root.page = { title: sessionLabel+' Decisions' };

        //=================================
        //
        //=================================
        function load() {

            return $http.get('/api/v2016/decision-texts', { params : { q : { treaty:treaty.code,  body: body, session: session }, s: { decision:1 }, f: { session: 1, decision: 1 , symbol: 1, title: 1, meeting: 1, body: 1, code: 1 } } }).then(function(res){

                $scope.decisions = res.data;

                $scope.decisions.forEach(function(d){
                    d.symbolText = sessionLabel + '/' + d.decision;
                });

                return $http.get('/api/v2015/treaties/'+treaty.code, { cache: true } );

            }).then(function(res){

                $scope.treaty = treaty = res.data;

            }).then(function(){

                if(!canComment())
                    return;

                $scope.decisions.forEach(function(d){
                    $http.get('/api/v2017/comments', { params : { q: { type:'decision', resources: d.code }, c:1 } }).then(function(res){
                        d.hasComments = res && res.data && res.data.count;
                    });
                });

            }).catch(function(err){

                err = (err||{}).data || err;

                console.error(err);
            });
        }

        //==============================
        //
        //==============================
        function canComment() {
            return _.intersection(user.roles, ["Administrator","DecisionTrackingTool", "ScbdStaff"]).length>0
        }

        //==============================
        //
        //==============================
        function edit(decision, hash) {

            $location.url(('/'+decision.body+'/'+decision.session+'/'+decision.decision+'/edit').toLowerCase());

            if(hash)
                $location.hash(hash);

        }

        function pad(input) {
            var output = (input || '').toString();
            while(output.length<2) output = '0' + output;
            return output;
        }
    }];

