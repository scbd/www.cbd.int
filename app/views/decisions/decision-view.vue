<template>
<div class="decision-tracking" v-if="decision">
	
	<header-decisions>
		<span class="float-right">
			<decision-view-help title="Help" />
			<a href="#" v-if="canComment" class="btn btn-default" @click.prevent="edit('comment')" style="margin-top:2px;color:inherit">
				<i class="fa fa-comment-o" aria-hidden="true"></i>
			</a>
			<a href="#" v-if="canEdit" class="btn btn-default" @click.prevent="edit()" style="margin-top:2px;color:inherit">
				<i class="fa fa-edit" aria-hidden="true"></i>
			</a>
		</span>						
		<h1><span id="step1">{{ pageTitle }}</span></h1>
	</header-decisions>

    <div class="view-decision row">
		<div class="col-md-6">
			<div class="document card border-primary">
    			<div class="card-header bg-primary text-white">
    				<b v-if="decision" id="step2">{{decision.symbol || 'TODO'}}</b>

					<div class="float-right">
						<select id="step3" v-model="selectedLocale" class="badge badge-info">
							<option 
								v-for="(language, locale) in languages"
								:key="locale" 
								:value="locale">
								{{language}}
							</option>
						</select>

						<a href="#" v-if="filters && Object.keys(filters).length > 0" class="badge badge-info" @click.prevent="filters = {}" style="margin-top:2px">
							<i class="fa fa-exclamation-triangle" aria-hidden="true"></i> filtered <i class="fa fa-times" aria-hidden="true"></i>
						</a>
					</div>
    			</div>
    			<div class="card-body scrollable-section">
					<h3 :lang="selectedLocale">{{decision.title | lstring(this.selectedLocale)}}</h3>
					<div v-for="node in decision.nodes" :key="node._id">
						<view-element 
							:node="node" 
							:filters="filters"
							:selectedNode.sync="selectedNode"
							:locale="selectedLocale"
						/>
					</div>
    			</div>
            </div>
		</div>
		<div class="col-md-6">
			<div class="document card border-grey">
				<div class="card-body scrollable-section">
					<dl>
						<dt v-if="decision.body">Body</dt>
						<dd v-if="decision.body">{{ bodyName }}</dd>

						<br v-if="decision.body">

						<dt v-if="decision.meeting">Meeting</dt>
						<dd v-if="decision.meeting">
							<meeting-card-list :meetings="[decision.meeting]" />
						</dd>
						<br>

						<div v-if="(sum(counts.types)+sum(counts.statuses))>0"> 

							<dt>Elements of decision</dt>
							<dd v-if="sum(counts.types)>0"> 
								<a href="#" class="badge badge-secondary text-nowrap" 
									@click.prevent="toggleFilters({ types: null })" 
									:class="{ disabled : filters && filters.types }">
									{{ sum(counts.types) }} 
									<i v-if="filters && filters.types" class="fa fa-times" aria-hidden="true"></i>
								</a>
								<a v-for="type in allFilters.types" :key="type.code"
									href="#" class="badge text-nowrap" 
									style="margin-right:3px;"
									@click.prevent="toggleFilters({ types: [type.code] })" 
									:class="`${!isFilterSelected('types', type.code) && 'disabled'} ${type.class || 'badge-secondary'}`" >
									{{ counts.types[type.code] || 0 }} {{type.title}} 
									<i class="fa fa-filter" aria-hidden="true"></i>
								</a>
							</dd>

							<dd v-if="sum(counts.statuses)>0"> 
								<a href="#" class="badge badge-secondary text-nowrap" 
									@click.prevent="toggleFilters({ statuses : null })" 
									:class="{ disabled : filters && filters.statuses }">
									{{ sum(counts.statuses) }}
									<i v-if="filters && filters.statuses" class="fa fa-times" aria-hidden="true"></i>
								</a>
								<a 
									v-for="status in allFilters.statuses" :key="status.code"
									href="#" class="badge text-nowrap" 
									style="margin-right:3px;"
									@click.prevent="toggleFilters({ statuses : [status.code]})"
									:class="`${!isFilterSelected('statuses', status.code) && 'disabled'} ${status.class || 'badge-secondary'}`" >
									{{ counts.statuses[status.code] || 0 }} {{ status.title }} 
									<i class="fa fa-filter" aria-hidden="true"></i>
								</a>
							</dd>
						</div>

						<div v-if="sum(counts.actors)>0"> 
							<dt>Actors</dt>
							<dd>
								<a href="#" class="badge badge-secondary text-nowrap" 
									@click.prevent="toggleFilters({ actors : null })" 
									:class="{ disabled : filters &&  filters.actors }">
									{{ sum(counts.actors) }} 
									<i v-if="filters && filters.actors" class="fa fa-times" aria-hidden="true"></i>
								</a>
								<a
									v-for="actor in allFilters.actors" :key="actor.code"
									href="#" class="badge text-nowrap" 
									style="margin-right:3px;"
									@click.prevent="toggleFilters({ actors : [actor.code] })" 
									:class="`${!isFilterSelected('actors', actor.code) && 'disabled'} ${actor.class || 'badge-secondary'}`" >
									{{counts.actors[actor.code]}} {{actor.title}}
									<i class="fa fa-filter" aria-hidden="true"></i>
								</a>
							</dd>
						</div>

						<div v-show="timelineMeetingCount > 0 || timelines.dates.length > 0 || timelines.continuous">
							<dt>Timeline</dt>
							<dd>
								<meeting-card-list :meetings="timelines.meetings" @update:count="timelineMeetingCount = $event" />
								<div v-for="date in timelines.dates" :key="date">
									<i class="fa fa-calendar" aria-hidden="true"></i> By {{ date | utcDate }}
								</div>
								<div v-if="timelines.continuous">
									<i class="fa fa-refresh" aria-hidden="true"></i> Continuous (no expiration)
								</div>
							</dd>
						</div>

						<div v-if="sum(counts.aichiTargets)>0"> 
							<dt>AICHI targets</dt>
							<dd>
								<a href="#" class="badge badge-secondary text-nowrap" 
									@click.prevent="toggleFilters({ aichiTargets : null })" 
									:class="{ disabled : filters &&  filters.aichiTargets }">
									{{sum(counts.aichiTargets)}} 
									<i v-if="filters && filters.aichiTargets" class="fa fa-times" aria-hidden="true"></i>
								</a>
								<span class="chip-sm" 
									v-for="aichiTarget in allFilters.aichiTargets" 
									:key="aichiTarget" 
									@click="toggleFilters({ aichiTargets : [aichiTarget] })" 
									:class="`${!isFilterSelected('aichiTargets', aichiTarget) && 'disabled'} 'badge-secondary'`" >
										<img :title="aichiTarget.description" 
										:src="`/app/images/aichi-targets/abt-${aichiTarget.replace('AICHI-TARGET-','')}-96.png`" 
										width="20" style="margin: 1px 1px 1px 1px;">
								</span>
							</dd>
						</div>

						<div v-if="sum(counts.gbfTargets)>0"> 
							<dt>GBF targets</dt>
							<dd>
								<a href="#" class="badge badge-secondary text-nowrap" 
									@click.prevent="toggleFilters({ gbfTargets : null })" 
									:class="{ disabled : filters &&  filters.gbfTargets }">
									{{sum(counts.gbfTargets)}} 
									<i v-if="filters && filters.gbfTargets" class="fa fa-times" aria-hidden="true"></i>
								</a>
								<span class="chip-sm" 
									v-for="gbfTarget in allFilters.gbfTargets" 
									:key="gbfTarget" 
									@click="toggleFilters({ gbfTargets : [gbfTarget] })" 
									:class="`${!isFilterSelected('gbfTargets', gbfTarget) && 'disabled'} 'badge-secondary'`" >
										<img :title="gbfTarget.description" 
										:src="`/gbf/images/targets/target-${gbfTarget.replace('GBF-TARGET-','')}.png`" 
										width="20" style="margin: 1px 1px 1px 1px;">
								</span>
							</dd>
						</div>

						<div v-if="sum(counts.gbfGoals)>0"> 
							<dt>GBF goals</dt>
							<dd>
								<a href="#" class="badge badge-secondary text-nowrap" 
									@click.prevent="toggleFilters({ gbfGoals : null })" 
									:class="{ disabled : filters &&  filters.gbfGoals }">
									{{sum(counts.gbfGoals)}} 
									<i v-if="filters && filters.gbfGoals" class="fa fa-times" aria-hidden="true"></i>
								</a>
								<span class="chip-sm" 
									v-for="gbfGoal in allFilters.gbfGoals" 
									:key="gbfGoal" 
									@click="toggleFilters({ gbfGoals : [gbfGoal] })" 
									:class="`${!isFilterSelected('gbfGoals', gbfGoal) && 'disabled'} 'badge-secondary'`" >
										<img :title="gbfGoal.description" 
										:src="`/app/images/gbf-goals/gbf-${gbfGoal.replace('GBF-GOAL-','').toLowerCase()}-64.png`"
										width="20" style="margin: 1px 1px 1px 1px;">
								</span>
							</dd>
						</div>


						<div v-if="sum(counts.subjects)>0">
							<dt>Subjects</dt>
							<dd>
								<a href="#" class="badge badge-secondary text-nowrap" 
									@click.prevent="toggleFilters({ subjects : null })" 
									:class="{ disabled : filters &&  filters.subjects }">
									{{sum(counts.subjects)}} 
									<i v-if="filters && filters.subjects" class="fa fa-times" aria-hidden="true"></i>
								</a>

								<a href="#" class="badge text-nowrap" 
									v-for="subject in allFilters.subjects" 
									:key="subject.code"
									style="margin-right:3px;"
									@click.prevent="toggleFilters({ subjects : [subject.code] })" 
									:class="`${!isFilterSelected('subjects', subject.code) && 'disabled'} ${subject.class || 'badge-secondary'}`" >
									{{counts.subjects[subject.code]}} {{subject.title}}
								</a> 
							</dd>
						</div>

						<div v-if="decisionDocuments && decisionDocuments.length > 0">
							<dt>Decision document</dt>
							<dd v-for="d in decisionDocuments" :key="d">
								<div class="card" style="margin-bottom:4px">
									<div class="card-body" style="padding:12px;font-size:0.9em">
										<document-files :files="d.files" class="visible-xs pull-right"></document-files>
										<b>{{d.symbol}}</b>
										<div>{{ decision.title | lstring }}</div>
										<document-files class="hidden-xs" :files="d.files"></document-files>
									</div>
								</div>
							</dd>
						</div>


						<div v-if="outcomes && outcomes.length > 0">
							<dt>Outcomes</dt>
							<dd>
								<meeting-card-list v-if="outcomeMeetings.length > 0" :meetings="outcomeMeetings"></meeting-card-list>
								<meeting-document-card-list v-if="outcomeDocuments.length > 0" :documents="outcomeDocuments"></meeting-document-card-list>
								<notification-card-list v-if="outcomeNotifications.length > 0" :notifications="outcomeNotifications"></notification-card-list>
							</dd>
						</div>

						<div v-if="meetings && meetings.length > 0">
							<dt>Related meetings</dt>
							<dd>
								<meeting-card-list :meetings="meetings"></meeting-card-list>
							</dd>
						</div>

						<div v-if="notifications && notifications.length > 0">
							<dt>Related notifications</dt>
							<dd>
								<notification-card-list :notifications="notifications"></notification-card-list>
							</dd>
						</div>

						<div v-if="documents && documents.length > 0">
							<dt>Related documents</dt>
							<dd>
								<meeting-document-card-list :documents="documents"></meeting-document-card-list>
							</dd>
						</div>

						<span v-show="relatedDecisionCount > 0">
							<dt>Related decisions / recommendations</dt>
							<dd>
								<decision-card-list :decisions="decisions" @update:count="relatedDecisionCount = $event" />
							</dd>
							<br>
						</span>

						<div v-if="lastUpdated">
							<dt>Last updated</dt>
							<dd><i class="fa fa-calendar" aria-hidden="true"></i> {{ lastUpdated | localDate }}</dd>
						</div>

					</dl>
				</div>
			</div>
		</div>
    </div>
</div>
</template>

<script>
import _ from 'lodash';
import moment from 'moment-timezone';
import DecisionApi from '~/api/decisions.js';
import ViewElement from '~/components/decisions/view-element.vue';
import types from '~/views/decisions/data/types.js';
import actors from '~/views/decisions/data/actors.js';
import statuses from '~/views/decisions/data/statuses.js';
import aichiTargets from '~/data/reports/aichiTargets.json';
import gbfTargets from '~/data/gbf-targets/targets.json';
import gbfGoals from '~/data/gbf-targets/goals.json';
import DocumentFiles from '~/components/references/document-files.vue';
import DecisionCardList from '~/components/references/decision-card-list.vue';
import MeetingCardList from '~/components/references/meeting-card-list.vue';
import NotificationCardList from '~/components/references/notification-card-list.vue';
import MeetingDocumentCardList from '~/components/references/meeting-document-card-list.vue';
import term from '~/filters/term.js';
import referenceType from '~/util/reference-type';
import languages from '~/data/languages.js';
import { BODY_TREATIES, BODY_NAMES } from '~/data/treaties.js';
import { buildDecisionCode, formatSession } from '~/util/decisions.js';
import { escape as solrEscape } from '~/api/solr';
import lstring from '~/filters/lstring.js';
import DecisionViewHelp from '~/components/decisions/decision-view-help.vue';

const scrollOptions = {
	block: 'center',
	behavior: "smooth"
};

export default {
    name: 'DecisionView',
	components: {
		ViewElement,
		DocumentFiles,
		DecisionCardList,
		MeetingCardList,
		NotificationCardList,
		MeetingDocumentCardList,
		DecisionViewHelp
	},
    filters: {
		lstring,
        lowercase(text) {
            return (text??'').toString().toLowerCase()
        },
        utcDate(date) { // 'YYYY-MM-DD' => '31 Dec 2030'
            return new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
        },
        localDate(date) { // ISO timestamp => 'December 9, 2026' in viewer's timezone
            return moment(date).format('LL');
        }
    },
    props: {
		user: { type: Object, required: false}
	},
	data() {
		return {
			api: {},
			decision: null,
			decisionDocuments: [],
			filters: {},
			allFilters: {},
			selectedNode: null,
			selectedLocale: 'en',
			relatedDecisionCount: 0,
			timelineMeetingCount: 0
		}
	},
    computed: {
		types() { return types},
		actors() { return actors},
        statuses() { return statuses},
		aichiTargets() { return aichiTargets},
		gbfTargets() { return gbfTargets},
		gbfGoals() { return gbfGoals},
		bodyName() { return BODY_NAMES[this.decision.body] || this.decision.body.toUpperCase() },
		pageTitle() {
			if(!this.decision) return '';
			const { body, session, decision } = this.decision;

			return `Decision ${formatSession(body, session)}/${decision}`;
		},
		languages() {
			const {decision} = this;
			if(!decision) return [];

			const {title} = decision;
			if(!title) return [];

			return _.pick(languages, _.keys(title));
		},
		canEdit() {
			return true;
		},
		canComment() {
			return true;
		},
		counts() {
			const {decision, selectedNode} = this;
			
			const src 			= findNode(decision, selectedNode) || decision;
			let counts 			= {};
			counts.types 		= _.countBy(getTags(src, "type", true));
			counts.statuses 	= _.countBy(getTags(src, "statuses", true));
			counts.actors 		= _.countBy(getTags(src, "actors", true));
			counts.aichiTargets = _.countBy(getTags(src, "aichiTargets", true));
			counts.gbfTargets 	= _.countBy(getTags(src, "gbfTargets", true));
			counts.gbfGoals 	= _.countBy(getTags(src, "gbfGoals", true));
			counts.subjects 	= _.countBy(getTags(src, "subjects", true));
			return counts;
		},
		documents() {
			const {decision, selectedNode} = this;
			const src = findNode(decision, selectedNode) || decision;

			const documents = getTags(src, 'documents') || [];

			return documents.filter(code => !/^SCBD\/LOG/.test(code||'')); //return public documents only
		},
		outcomes() {
			const {decision, selectedNode} = this;

			const src = findNode(decision, selectedNode) || decision;

			const outcomes = getTags(src, 'outcomes') || [];

			return outcomes;
		},
		// An outcome is a meeting, a document, a notification or a link.
		// The type is not stored, it is inferred from the code (see ~/util/reference-type).
		outcomeMeetings() {
			return this.outcomes.filter(code => !!code && ['meeting', 'url'].includes(referenceType(code)));
		},
		outcomeDocuments() {
 			return this.outcomes.filter(code => !!code && referenceType(code) === 'document');
		},
		outcomeNotifications() {
			return this.outcomes.filter(code => !!code && referenceType(code) === 'notification');
		},
		meetings() {
			const {decision, selectedNode} = this;

			const src = findNode(decision, selectedNode) || decision;

			return getTags(src, 'meetings') || [];
		},
		timelines() {
			const {decision, selectedNode} = this;

			const src  = findNode(decision, selectedNode) || decision;
			const list = src ? getTags(src, 'timeline') : [];

			return {
				meetings:   _(list).filter({ type: 'meeting' }).map('meeting').uniq().value(),
				dates:      _(list).filter({ type: 'date' }).map('date').uniq().sortBy().value(),
				continuous: _.some(list, { type: 'continuous' }),
			};
		},
		notifications() {
			const {decision, selectedNode} = this;

			const src = findNode(decision, selectedNode) || decision;

			return getTags(src, 'notifications') || [];
		},

		decisions() {
			const {decision, selectedNode} = this;

			const src = findNode(decision, selectedNode) || decision;

			const decisions = getTags(src, 'decisions') || [];

			return decisions;
		},
		lastUpdated() {
			const {decision, selectedNode} = this;

			const src = findNode(decision, selectedNode);

			if(!src) return decision.meta?.updatedOn;

			return _(getTags(src, 'meta', true)).map('updatedOn').compact().sortBy().last(); // ISO dates: string sort = chronological
		}
    },
	watch: {
		selectedNode: onChangeSelectedNode,
		filters(val) {
			if(_.isEmpty(val)) return;
			
			this.$nextTick().then(() => {
				document.querySelector(".paragraph:not(.dimmed)").scrollIntoView(scrollOptions);	
			});
		}
	},
    methods: {
		edit,
		toggleFilters,
		loadRelatedDecisions,
		loadDecisionDocuments,
		isFilterSelected,
		lookupTermText,
		loadFilters,
		sum,
		onChangeSelectedNode
    },
	mounted: load
}

function findNode(collection, code) {
	if(collection && collection.code && collection.code.indexOf(code) === 0) {
		return collection;
	} else if (!_.isEmpty(collection.nodes)) {
		let result = null;
		collection.nodes.forEach(node => {
			if(result) return;
			result = findNode(node, code);
		});
		return result;
	}
	return null;
}

async function load() {
	const { $route, $router } = this;

	this.api = new DecisionApi();
	
	let treaty    	= null;

	const body      = $route.params.body.toUpperCase();

	if(BODY_TREATIES[body]) treaty = { code : BODY_TREATIES[body] };

	if(!treaty) {
		$router.replace({ path: '/' });
		return;
	}

	const pathParser = /^(?<dec>\d+)(?:\/(?<para>.*))?/;

	if(!pathParser.test($route.params.decision)) throw Error("Invalid path")

	const parsed = pathParser.exec($route.params.decision);
	const session = parseInt($route.params.session);
	const number  = parseInt(parsed.groups.dec);
	const para    = parsed.groups?.para?.toUpperCase();

	treaty 			= await this.api.getTreaties(treaty.code);

	const code = buildDecisionCode(body, session, number);

	const [decision, nodes] = await Promise.all([
		this.api.queryDecisionTree(code),
		this.api.queryDecisionNodes(code).catch(err => { console.error('Failed to load decision nodes meta', err); return []; })
	]);
	setNodesMeta(decision, _.zipObject(_.map(nodes, '_id'), _.map(nodes, 'meta'))); // tree endpoint strips node meta
	const relatedDecisions = await this.loadRelatedDecisions(decision.code);
	decision.decisions = _.union(decision.decisions||[], relatedDecisions);
	this.decision = decision;

	this.decisionDocuments = await this.loadDecisionDocuments(decision);

	await this.loadFilters();

	if(para) {
		const node = `${code}/${para}`.replace(/\d+/g, pad);
		const element = document.querySelector(`a[name="${node.replace(/\//g, '-')}"]`);
		if(element) { 
			this.selectedNode = node;
			element.scrollIntoView(scrollOptions);
		}
		else {
			const path = $route.path.substring(0, $route.path.lastIndexOf("/"));
			$router.replace({path}); //TODO
		}
	}
}

async function loadFilters() {
	const {decision, selectedNode} = this;

	let allFilters = {};

	if(!decision) {
		this.$set({}, "allFilters", {});
		return;
	}

	const collection = findNode(decision, selectedNode) || decision

	allFilters.types = getTags(collection, "type").map(tag => types.find(item => item.code === tag) || tag);
	allFilters.statuses = getTags(collection, "statuses").map(tag => statuses.find(item => item.code === tag) || tag);
	allFilters.actors = getTags(collection, "actors").map(tag => actors.find(item => item.code === tag) || tag);
	allFilters.aichiTargets = getTags(collection, "aichiTargets").map(tag => aichiTargets.find(item => item.index === tag) || tag);
	allFilters.gbfTargets = getTags(collection, "gbfTargets").map(tag => gbfTargets.find(item => item.index === tag) || tag);
	allFilters.gbfGoals = getTags(collection, "gbfGoals").map(tag => gbfGoals.find(item => item.index === tag) || tag);

	//load subjects
	const codes = getTags(collection, 'subjects');
	const subjects = codes.map(async code => {
		const title = await lookupTermText(code) 
		return {code , title}
	});
	const data = await Promise.all(subjects);
	allFilters.subjects = data;

	this.$set(this, 'allFilters', allFilters);
}

async function onChangeSelectedNode(selectedNode) {
	const {decision, $route, $router} = this;

	await this.loadFilters();

	const body = $route.params.body.toUpperCase();

	const {code} = findNode(decision, selectedNode) || decision;

	const path = `${code.substring(code.indexOf(body))}`.toLowerCase();
	$router.replace({path});
}

async function loadDecisionDocuments(decision) {
	const params = {
		fl: 'id,symbol_s,schema_s,position_i,meeting_ss,title_*, description_*,file_ss,url_ss',
		q : 'treaty_s:'+solrEscape(decision.treaty) + ' AND body_s:'+solrEscape(decision.body.replace(/^(CP|NP)$/, '$1MOP')) + ' AND session_i:'+solrEscape(decision.session) + ' AND decision_i:'+solrEscape(decision.decision), // index body_s uses CPMOP/NPMOP
	};

	const result = await this.api.queryDecisionDocuments(params);
	
	return _(result.response.docs).map(function(n) {
		const doc = _.defaults(n, {
			_id: n.id,
			symbol: n.symbol_s,
			type:   n.schema_s.replace(/^x-/, ''),
			status : 'public',
			title : { en : n.title_t },
			files : _.map(n.file_ss, function(f){ return JSON.parse(f); }),
			url :  n.url_ss[0]
		});

		if(!doc.files || doc.files.length === 0)
			doc.files = [{ language:'en', url:doc.url,  type:'text/html' }];

		return doc;
	}).sortByOrder(['position_i', 'symbol_s'], ['asc', 'asc']).value();
}

async function loadRelatedDecisions(code){
	var WithDot   = code.replace(/(\w+\/\w+\/\w+\/\w+)\/(.+)/, '$1.$2');
	var WithSlash = code.replace(/(\w+\/\w+\/\w+\/\w+)\.(.+)/, '$1/$2');

	var params = {
		q : { "decisions" : { "$in" : [WithDot, WithSlash]} },
		f : { "code":1 }
	};

	const result = await this.api.getRelatedDecisions(params);
	return _.map(result.data, "code");
}

function toggleFilters(newFilters) {
	let filters = {};
	const oldFilters = this.filters || {};

	var keys = _.union(_.keys(oldFilters), _.keys(newFilters || {}));

	keys.forEach(function(key) {

		var o = oldFilters[key] || [];
		var n = newFilters[key] || [];
		var r = _(_.difference(o,n)).union(_.difference(n,o)).compact().value();

		if(newFilters[key]===null) r = null;

		if(!_.isEmpty(r)) {
			filters = filters || {};
			filters[key] = r;
		}
	});

	this.filters = filters;
}

function edit(hash) {
	const pathParser = /^(?<dec>\d+)(?:\/(?<para>.*))?/;

	const {$route, $router} = this;
	
	const body = $route.params.body.toUpperCase();
	const parsed = pathParser.exec($route.params.decision);
	const session = parseInt($route.params.session);
	const decision  = parseInt(parsed.groups.dec);

	hash = hash ? `#${hash}` : '';
	const path = `${body}/${pad(session)}/${pad(decision)}/edit${hash}`.toLowerCase();
	$router.push({path});
}

function pad(input) {
	var output = (input || '').toString();
	while(output.length<2) output = '0' + output;
	return output;
}

function isFilterSelected(type, code) {
	const {filters} = this;

	if(_.isEmpty(filters)) return true;

	if(_.isEmpty(filters[type])) return false;

	return filters[type].some((c) => c === code);
}

function getTags(collection, field, all) {
	let list = [];
	if(!_.isEmpty(collection[field])) list.push(collection[field]);

	if(!_.isEmpty(collection.nodes)) {
		collection.nodes.forEach((node) => {
			var sublist = getTags(node, field, all);
			list.push(sublist);
		});
	}

	if(all) return _(list).flatten().value(); 

	return _(list).flatten().uniq().value();
}

function setNodesMeta(collection, metaById) {
	(collection.nodes || []).forEach(node => {
		node.meta = metaById[node._id];
		setNodesMeta(node, metaById);
	});
}

async function lookupTermText(code) {
	var termCode = {identifier:code};
	const text = await term(termCode);
	return text;
}

function sum(object) {
	return _.sum(_.values(object));
}

</script>

<style scoped>
.disabled {
	opacity: 50%;
}

.scrollable-section {
	overflow-y: auto;
	max-height: 100vh;
	padding-bottom: 30px;
}

.card-header:first-child {
    position: sticky;
    top: 0px;
    z-index: 1;
}

[lang="ar"] {
  direction:rtl;
  text-align: right;
}
</style>