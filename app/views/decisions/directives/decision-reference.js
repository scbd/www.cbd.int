import '~/filters/lstring'
import _   from 'lodash'
import app from '~/app'
import template from './decision-reference.html'
import { indexQuery } from '~/services/decision-index'
import { formatItem, formatSubItem } from '~/util/decisions'


	app.directive('decisionReference', ['$http', function($http) {
		return {
			restrict : "E",
			template : template,
            replace: true,
			scope: {
                symbol:"<",
            },
			link: function ($scope) {

                $scope.formatItem    = formatItem;
                $scope.formatSubItem = formatSubItem;

                lookup($scope.symbol);


                //===========================
                //
                //===========================
                function lookup(code) {

                    if(!code)
                        return;

                    if(isUrl(code||'')) {
                        $scope.url = code;
                        return;
                    }

                    var elementCode = code.replace(/(\w+\/\w+\/\w+\/\w+)\/(.+)/, '$1.$2');

                    $http.get("/api/v2016/decision-texts", {
                        cache: true,
                        params: {
                            q:  { $or: [ { 'code' : code }, { 'elements.code' : elementCode } ]},
                            f:  { "code":1, "symbol":1, "treaty":1, "body":1, "session":1, "decision":1, "meeting":1, "title":1, "elements.code":1, "elements.section":1, "elements.paragraph":1, "elements.item":1, "elements.subitem":1, "elements.text":1 },
                            l:1
                        }
                    }).then(function(res){

                        // Only COP decisions live in the decisions collection; recommendations
                        // (SBI, SBSTTA, WG8J...) exist only in the search index.
                        if(!res.data || !res.data.length)
                            return lookupIndex(code);

                        var decision = res.data[0];
                        var url      = '/decisions/'+decision.body.toLowerCase()+'/'+decision.session+'/'+decision.decision;

                        decision.elements = _.filter(decision.elements||[], { code: elementCode });

                        if(decision.elements[0]) {
                            // Mirrors the tree's node codes: {section}{paragraph}[.{item}[.{subitem}]]
                            var el = decision.elements[0];
                            var path = [(el.section||'')+(el.paragraph||''), el.item, el.subitem]
                                       .filter(function(part) { return part !== null && part !== undefined && part !== ''; })
                                       .join('.');

                            if(path) url += '/'+path;
                        }

                        $scope.url = url;
                        $scope.decision = decision;
                    });
                }

                //===========================
                //
                //===========================
                function lookupIndex(code) {

                    var query = indexQuery([code]);

                    if(!query)
                        return;

                    return $http.get("/api/v2013/index", {
                        cache: true,
                        params: {
                            q  : 'schema_s:(decision recommendation) AND (' + query + ')',
                            fl : 'symbol_s,body_s,session_i,decision_i,title_t,url_ss',
                            rows: 1
                        }
                    }).then(function(res) {

                        var docs = res.data && res.data.response && res.data.response.docs;

                        if(!docs || !docs.length)
                            return;

                        // The index has no element data, so a paragraph-level reference
                        // resolves to its parent decision / recommendation.
                        $scope.url      = (docs[0].url_ss || [])[0];
                        $scope.decision = { symbol: docs[0].symbol_s, title: docs[0].title_t };
                    });
                }

                //====================================
                //
                //====================================
                function isUrl(text) {
                    return /^(?:\w+:)?\/\/([^\s\.]+\.\S{2}|localhost[\:?\d]*)\S*$/i.test(text||'');
                }
            }
        };
    }]);