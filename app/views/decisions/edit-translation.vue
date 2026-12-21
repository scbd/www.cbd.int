<template>
    <div>
        <div>
            <table>
                <thead>
                    <tr class="text-center">
                        <td class="bg-primary text-white font-weight-bold">English</td>
                        <td class="bg-primary text-white font-weight-bold">
                            <select id="languages" v-model="selectedLanguage" class="badge"
                            :disabled="isEditorOpen">
                                <option 
                                    v-for="(language, locale) in languages"
                                    :key="locale" 
                                    :value="locale">
                                    {{language}}
                                </option>
                            </select>
                            <span class="float-right" style="background: white" v-show="isEditorOpen">
                                <a href="#" class="text-success mx-1" @click.prevent="saveAll"><i class="fa fa-check"></i></a>
                                <a href="#" class="text-danger mx-1" @click.prevent="cancelAll"><i class="fa fa-times"></i></a>
                            </span>
                        </td>
                    </tr>
                </thead>
                <tbody>
                    <tr v-if="decision && decision.title && decision.title.en">
                        <td class="border border-grey p-2"><span v-html="sanitizeHtml(decision.title.en)" /></td>
                        <td class="border border-grey p-2">
                            <div v-if="decision.editor">
                                <input type="text" class="w-100 p-2" :locale="selectedLanguage" v-model="decision.editorHtml" />
                                <div class="text-right">
                                    <span class="btn text-success" @click="save(decision)"><i class="fa fa-check"></i></span>
                                    <span class="btn text-danger" @click="cancel(decision)"><i class="fa fa-times"></i></span>
                                </div>
                            </div>
                            <div v-else class="paragraph" @click="edit(decision, true)">
                                <span v-if="decision.title[selectedLanguage]" :lang="selectedLanguage" v-html="sanitizeHtml(decision.title[selectedLanguage])" />
                                <span v-else class="text-muted">&lt;click to add translation&gt;</span>
                            </div>
                        </td>
                    </tr>
                    <tr v-for="(row, index) in rows" :key="index" v-show="!isEmpty(row.html)">
                        <td class="border border-grey p-2"><span v-html="sanitizeHtml(row.html.en)" /></td>
                        <td class="border border-grey p-2">
                            <div v-if="rows[index].editor">
                                <text-editor :html.sync="row.editorHtml" :locale="selectedLanguage" />
                                <div class="text-right">
                                    <span class="btn text-success" @click="save(row)"><i class="fa fa-check"></i></span>
                                    <span class="btn text-danger" @click="cancel(row)"><i class="fa fa-times"></i></span>
                                </div>
                            </div>
                            <div v-else class="paragraph" @click="edit(row)">
                                <span v-if="row.html[selectedLanguage]" :lang="selectedLanguage" v-html="sanitizeHtml(row.html[selectedLanguage])" />
                                <span v-else class="text-muted">&lt;click to add translation&gt;</span>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<script>
import DecisionApi from '~/api/decisions.js';
import { cloneDeep, isEmpty } from 'lodash'
import TextEditor, { EditorTypes } from '~/components/text-editor.vue';
import { UN as languages } from '~/data/languages.js';
import { BODY_TREATIES } from '~/data/treaties.js';
import { buildDecisionCode, htmlToText, textChange, postChangeLog } from '~/util/decisions.js';
import { sanitizeHtml } from '~/services/html';
import { LOG_FAILED_WARNING } from '~/data/decisions/change-log.js';

export default {
    name: 'DecisionEditTranslations',
    components : { TextEditor },
    props: { },
    data() {
        return {
            selectedLanguage: 'fr',
            rows: [],
            nodes: [],
            decision: {}
        }
    },
    computed: {
        EditorTypes() { return EditorTypes},
        editorConfig() {
            return {
                toolbar: [ 'bold', 'italic'],
                language: {
                    ui: 'en', // The UI will be English.
                    content: this.selectedLanguage
                }
            };
        },
        languages() {
            const langs = cloneDeep(languages);
            delete langs.en;
            return langs;
        },
        isEditorOpen() {
            return this.rows.some((r) => r.editor);
        }
    },
    created,
    methods: {
        edit,
        saveAll,
        cancelAll,
        save, 
        cancel,
        isEmpty,
        sanitizeHtml
    }
}

async function created() {
    this.api = new DecisionApi();

	let treaty    = null ;
    const { $route } = this;
	const body      = $route.params.body.toUpperCase();
	const session   = parseInt($route.params.session);
	const number    = parseInt($route.params.decision);

	if(BODY_TREATIES[body]) treaty = { code : BODY_TREATIES[body] };

	if(!treaty) {
		this.$router.replace({ path: '/' });
		return;
	}

	treaty = await this.api.getTreaties(treaty.code);

	const code = buildDecisionCode(body, session, number);


    const decision = await this.api.getDecision(code);
    decision.editor = false;
    decision.editorHtml = '';
    decision.title = decision.title || {}
    this.decision = decision;

    const rowData = await this.api.queryDecisionNodes(code);
    rowData.forEach(row=>{
        row.editor = false;
        row.editorHtml = '';
        row.html = row.html || {}
    });
    this.rows = rowData;
}

function edit(row, isTitle) {
    row.editor = true;
    row.editorHtml = (isTitle? row.title : row.html)[this.selectedLanguage] || '';
}

async function saveAll() {
    const {decision, rows} = this;
    const openRows = [decision, ...rows].filter((r) => r.editor);
    openRows.forEach(r => this.save(r));
}

async function cancelAll() {
    const {decision, rows} = this;
    [decision, ...rows].forEach(r => {
        r.editor = false;
        r.editorHtml = '';
    })
}

async function save(row) {
    if(!isEmpty(row.title)) {
        row.title[this.selectedLanguage] = row.editorHtml;
        const result = await this.api.updateDecision(row._id, row);
        this.decision = {...result, editor: false, editorHtml: ''};
    } else {
        const html   = row.editorHtml;
        const locale = this.selectedLanguage;

        const { decisionId } = row
        const before = htmlToText(row.html[locale]);

        const result = await this.api.updateDecisionNodeText(decisionId, row._id, locale, html );

        row.html = result;
        row.editor = false;
        row.editorHtml = '';

        const change = textChange(`Translation updated (${locale.toUpperCase()})`, before, htmlToText((result || {})[locale]));
        if(!await postChangeLog(this.api, row.code, change)) alert(LOG_FAILED_WARNING);
    }
}

function cancel(row) {
    row.editor = false;
    row.editorHtml = '';
}

</script>


<style scoped>
table {
    width: 100%;
}

table td {
    width: 50%;
}

.paragraph {
  min-height:15px;
  padding: 5px;
  border: dotted 1px #c0c0c0; 
}

[lang="ar"] {
  direction:rtl;
  text-align: right;
}
</style>