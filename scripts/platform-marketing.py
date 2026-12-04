#!/usr/bin/env python3
"""Build the public field guide from brand chrome and the allowlisted research projection."""
from pathlib import Path
from html import escape as E
from itertools import groupby
import json, re, hashlib

ROOT = Path(__file__).resolve().parents[1] / 'public'
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from site_nav import site_nav, site_nav_assets, site_nav_ts
OUT = ROOT / 'platform'
def dataset(path): return json.loads((ROOT / path).read_text())
items = dataset('platform/data/instruments.json')
counts = dataset('platform/data/counts.json')
links = dataset('assets/brain/data/instruments-index.json')
regions = {r['id']: r for r in dataset('assets/brain/data/regions.json')['regions']}
brand = (ROOT / 'index.html').read_text()
icon = re.search(r'<link rel="icon"[^>]+>', brand)[0]
dialog = re.search(r'<dialog class="auth-dialog".*?</dialog>', brand, re.S)[0].replace('<form class="auth-email-form"','<form method="dialog" class="auth-email-form"')
theme = re.search(r'<button class="theme-toggle".*?</button>', brand, re.S)[0]
P = '/platform/'
STUDIO = 'https://studio.nanonetes.com/member/'
ENTITY = P+'knowledge/entity/'
SOURCE = P+'knowledge/source/'
FACTS = P+'knowledge/?collection=entity'
SOURCES = P+'knowledge/?collection=source'
ASSIGN = P+'assignments/'
AGENT = P+'agents/'
PRICES = P+'pricing/'
PRIVACY = P+'privacy/'
ACCOUNT = '/account/'
MCP = 'https://nanonetes.com/platform/mcp'
SKILL = P+'skills/'
ARTICLE = SOURCE+'5c8239d0336275051617f9'
CASE = ENTITY+'anterior-cingulate-gyrus-midline'
PAPER = SOURCE+'c9b486a1aba75945696efa'

def a(url, text): return f'<a href="{E(url)}">{E(text)}</a>'
def actions(*pairs): return '<p class="actions">'+''.join(a(*p) for p in pairs)+'</p>'
def rows(*entries):
    return '<ul class="ledger">'+''.join(f'<li><span>{E(label)}</span><p>{E(text)}</p>{a(url,cta) if url else ""}</li>' for label,text,url,cta in entries)+'</ul>'
def notes(*entries):
    return '<dl class="definitions">'+''.join(f'<div><dt>{E(k)}</dt><dd>{E(v)}</dd></div>' for k,v in entries)+'</dl>'
def faq(*entries): return '<div class="questions">'+''.join(f'<details><summary>{E(k)}</summary><p>{E(v)}</p></details>' for k,v in entries)+'</div>'
def sec(id,label,title,lead,body): return (id,label,title,lead,body)
def record(id): return dataset('platform/data/entity/'+hashlib.sha256(id.encode()).hexdigest()[:2]+'.json')[id]
def plate():
    buttons=''.join(f'<button type="button" data-view="{slug}" aria-pressed="{str(i==0).lower()}">{label}</button>' for i,(slug,label) in enumerate([('lateral','Lateral'),('superior','Superior'),('anterior','Anterior')]))
    return f'<figure class="plate" data-plate><div class="instrument-label"><span>Atlas plate / 01</span><span>fsaverage</span></div><img width="720" height="560" src="{P}plates/lateral.png" alt="Left lateral projection of the atlas cortical surface"><figcaption><span>Cortical surface</span><span class="plate-views" aria-label="Projection">{buttons}</span></figcaption></figure>'
def orbit_surface():
    return f'''<figure class="surface" data-surface aria-labelledby="surface-title">
      <header><h2 id="surface-title">Cortical surface</h2><span>fsaverage</span></header>
      <div class="surface-stage"><img src="{P}plates/lateral.png" width="720" height="560" fetchpriority="high" alt="Left lateral view of the cortical surface"><canvas width="720" height="560" tabindex="0" aria-label="Rotatable cortical surface" aria-describedby="surface-help" hidden></canvas></div>
      <figcaption><div class="surface-views" role="group" aria-label="Atlas orientation" hidden><button type="button" data-angle="lateral" aria-pressed="true">Side</button><button type="button" data-angle="front" aria-pressed="false">Front</button><button type="button" data-angle="top" aria-pressed="false">Top</button><button type="button" data-turn aria-pressed="false" hidden>Rotate</button></div><span data-surface-status aria-live="polite">Lateral view</span></figcaption>
      <p id="surface-help" data-drag-help hidden>Drag sideways or use the arrow keys. Home resets the view.</p>
    </figure>'''


def compare(label, entries):
    # All cases remain readable without enhancement. The browser selects one case at a time.
    controls = ''.join(f'<button type="button" data-pick="{i}" aria-pressed="{str(i==0).lower()}">{E(title)}</button>' for i,(title,_) in enumerate(entries))
    panes = ''.join(f'<div class="compare-case" data-case="{i}">{body}</div>' for i,(_,body) in enumerate(entries))
    return f'<div class="comparison" data-comparison><div class="choice-line" role="group" aria-label="{E(label)}" hidden>{controls}</div>{panes}</div>'


def trial():
    return '<figure class="trial" data-trial><div class="instrument-label"><span>Eriksen flanker</span><span>Practice only</span></div><div class="stimulus" role="img" aria-label="Five arrows. The centre points right.">← ← <b>→</b> ← ←</div><figcaption>Choose the direction of the <strong>centre arrow</strong>. Ignore the other four.</figcaption><p class="response"><button type="button" data-direction="left">← Left</button><button type="button" data-direction="right">Right →</button></p><output aria-live="polite">Illustration only. Nothing is saved or sent.</output></figure>'
def catalog(full=False):
    groups=[]
    for name,group in groupby(sorted(items,key=lambda x:x['group']),lambda x:x['group']):
        g=list(group);entries=''.join(f'<li data-item><span>{a(i["url"],i["name"])}<small>{E(i["measures"])}</small></span><span>{i["minutes"] or "—"} min</span></li>' for i in (g if full else g[:3]));groups.append(f'<details><summary>{E(name)} <small>{len(g):02}</small></summary><ul>{entries}</ul></details>')
    search='<label class="search-label">Find an instrument<input type="search" placeholder="Try flanker, attention or WHO-5" data-filter></label><output aria-live="polite" data-found></output>' if full else ''
    return '<div class="catalog" data-catalog>'+search+''.join(groups)+'</div>'
def region_rows(ids):
    parts=[]
    for id in ids:
        e=record(id);url=e['links'][0];r=regions[url.split('/')[-2]];name=r['name'];coords=', '.join(map(str,r['mni']));parts.append(f'<li><span>{a(url,name)}<small>{E(r["kind"])} · MNI ({coords})</small></span>{a(ENTITY+id,"Registry record ↗")}</li>')
    return '<ul class="region-list">'+''.join(parts)+'</ul>'
REGIONS = ['frontal-pole-midline','anterior-cingulate-gyrus-midline','superior-temporal-gyrus-left','hippocampus-left','primary-visual-cortex-midline','fourth-ventricle-midline']
def evidence(): return '<form class="search-evidence" action="/platform/knowledge/"><label>Collection<select name="collection"><option value="entity">Memory 1 · canonical entities</option><option value="source">Memory 2 · source records</option></select></label><label>Search the catalogue<input name="q" type="search" maxlength="160" placeholder="A structure, instrument or source"></label><button>Find records →</button></form>'
def stages(*entries): return '<ol class="steps">'+''.join(f'<li><h3>{E(t)}</h3><p>{E(s)}</p></li>' for t,s in entries)+'</ol>'
def sample(eyebrow,lines,caption): return '<figure class="readout"><div class="instrument-label">'+E(eyebrow)+'</div>'+''.join(f'<p><span>{E(x)}</span><strong>{E(y)}</strong></p>' for x,y in lines)+f'<figcaption>{E(caption)}</figcaption></figure>'
def code(s): return '<pre tabindex="0"><code>'+E(s)+'</code></pre>'
def snippet(): return code('<iframe title="Eriksen flanker instrument"\n  src="https://nanonetes.com/platform/embed/flanker"\n  loading="lazy"></iframe>')
def who(): return rows(('Ordinary visit','A public link opens the task. The person who sent that link is not sent your activity.','/instruments/who5/','Read WHO-5'),('Private account','Sign in to keep supported completed results across devices. A guest run is not an account backup.',ACCOUNT,'Your results'),('Research invitation','The recipient is named before an adult opts in. Partial numeric observations may then be shared.',ASSIGN,'Invitation console'))
def sequence(): return stages(('Choose a page','Open the site that belongs to your account and choose the page you want to edit.'),('Change the draft','Edit the copy, insert a component or add an instrument. Wait for the save receipt before switching devices.'),('Review and publish','Open the preview. Check links, text and embeds. Publishing is a separate action that updates the visitor-facing site.'))
def paths(): return rows(('Clinicians','Read an instrument guide, try it privately, then decide whether a research invitation is appropriate.','/instruments/','Instrument library'),('Laboratories','Follow a canonical identifier into the literature or connect a read-only agent to the catalogue.',FACTS,'Research registry'),('Practices','Create a site, add a task, and review the draft without changing the public page.',STUDIO,'My Studio'))
def access(): return rows(('Public knowledge','Search entity names, instrument guides and references. No sign-in or secret is needed.',SKILL+'mindlink/SKILL.md','Knowledge skill'),('One private draft','An owner can issue an expiring key for one site. A draft change must cite its current revision.',SKILL+'webnetes/SKILL.md','Draft skill'),('Publication','Review the actual page and publish from Studio. No agent tool can publish on behalf of the owner.',STUDIO,'Open Studio'))
def console(): return '<div class="rpc"><div class="instrument-label">Streamable HTTP / public read</div>'+code(MCP)+'<p>Select a real, read-only request. The response below comes from this site’s MCP endpoint.</p><p class="response"><button type="button" data-rpc="list_instruments">Find flanker</button><button type="button" data-rpc="get_knowledge_record">Read a registry entry</button></p><pre tabindex="0"><output data-rpc-output aria-live="polite">No request sent.</output></pre></div>'

domains={
 'instruments':('Instruments','Instrument library','/instruments/'), 'regions':('Regions','Region directory','/regions/'), 'brain':('Brain','Open the 3D atlas','/brain/'), 'mindlink':('MindLink','Explore Memory 1',FACTS), 'studio':('Studio','Open my workspace',STUDIO), 'agents':('Agent Skills & MCP','Read the knowledge skill',SKILL+'mindlink/SKILL.md'), 'pricing':('Pricing','Compare proposed plans',PRICES+'#plans')}
product=lambda k:P+k+'/'
sections={}
sections['instruments']=[
 sec('practice','Practice trial','Find the middle arrow.','The flankers can agree with the target or point the other way. Try the example below, then compare it with the full task: only the latter runs the instrument and reports performance.',trial()+actions(('/instruments/flanker/','Read the protocol'),('/instruments/run/#flanker','Run the real flanker task'))),
 sec('directory','Task directory','Choose by what you want to measure.','Search all 51 runnable modules by name or measurement, or open a family. Each guide lists its own instructions and duration; a fast response task and a self-report scale do not measure the same thing.',catalog(True)),
 sec('protocol','Reading a protocol','Look at the response, not just the name.','Start with what the participant actually does. Then check what is counted and which comparison supports the interpretation.',rows(('Flanker','Choose the centre direction in a line of arrows. The surrounding arrows change the conflict in the display.','/instruments/flanker/','Open flanker'),('N-back','Compare the current item with one earlier in the sequence. Task instructions define the lag and the response.','/instruments/nback/','Open N-back'),('WHO-5','Answer the five well-being items using the stated time frame. The responses are not reaction-time trials.','/instruments/who5/','Open WHO-5'))),
 sec('results','Results & consent','Who receives this run?','A private run, a saved account result and a research invitation have different recipients. Choose the appropriate path before any response is collected.',who()+actions((PRIVACY,'Read the sharing policy'))),
 sec('interpret','Anatomical evidence','Follow the association.','The flanker record points to multiple anatomical entities. Start with a single mapped entry, open the dossier and inspect the reference before drawing a conclusion.',rows(('Instrument','The stable instrument entry lists mapped anatomical entities.',ENTITY+'instrument-flanker','See the mapping'),('Atlas entry','The midline anterior cingulate gyrus has its own identifier and dossier.',CASE,'Inspect the entity'),('Source metadata','The corresponding region-master record is a literature locator rather than a clinical interpretation.',PAPER,'Read source metadata')))]
sections['regions']=[
 sec('dossiers','Dossier index','Read a structure in context.','Choose a dossier to inspect its anatomy and associated instruments. For a link that distinguishes the named structure from a sided instance, use its registry record.',region_rows(REGIONS)),
 sec('coordinates','Coordinates','What does a point in MNI space tell you?','The three values locate a reference point in a standard space. They are not a scan of the person taking a browser task and do not describe the full boundary of a structure.',region_rows(REGIONS[:3])+actions(('/brain/','Compare in the atlas'))),
 sec('case','Worked example','From a task to a specific region.','Start with the flanker guide rather than assuming a one-to-one mapping. The registry preserves the difference between a general anatomical concept and its midline atlas entry.',stages(('Open the instrument record','Read its target list. Seeing more than one target is expected: this is an association index.'),('Open the midline entry','Follow its dossier link to read the anatomical context. Keep that identifier in your notes.'),('Inspect the reference','Read the region-master metadata. Follow the original source where available before interpreting an association.'))+actions((ENTITY+'instrument-flanker','Instrument record'),(CASE,'Midline entry'),(PAPER,'Reference'))),
 sec('language','Evidence vocabulary','Three labels, three different paradigms.','A role in a published experimental paradigm does not become a capability of the browser. Read the methods before interpreting the association.',notes(('Assessment','A study links a behavioural measure to a region. The task alone does not measure local neural activity.'),('Inhibition','A reference may concern an inhibitory manipulation. Showing the task does not reproduce that manipulation.'),('Stimulation','A study may involve stimulation equipment. The browser neither supplies the equipment nor stimulates the mapped structure.'))),
 sec('records','Registry & literature','Keep the entity and the citation together.','An anatomical ID tells you which entry was meant. A source record tells you where to look for its evidence. Neither substitutes for the other.',evidence()+actions((FACTS,'Browse entities'),(SOURCES,'Browse sources')))]
sections['brain']=[
 sec('views','Surface views','Turn the same surface.','These three projections use the cortical geometry shipped with the atlas. Change the view to compare the same folds from different directions, then open the full viewer to rotate freely.',plate()+actions(('/brain/','Open the interactive atlas'),(ENTITY+'cerebral-cortex','Cerebral cortex record'))),
 sec('navigate','Atlas controls','Start wide. Then isolate.','The atlas is a spatial tool, not just an illustration. Use a named entry to get oriented before reading its relationships.',stages(('Find a structure','Use the atlas search to select a named structure. Note its side rather than treating similarly named results as identical.'),('Change the view','Orbit the surface or switch to a slice in the viewer. A surface projection and a sectional view answer different questions.'),('Open the dossier','Use the region record for coordinates, associations and references. Return to the atlas when spatial context matters.'))+actions(('/brain/','Launch Brain'),('/regions/','Browse by name'))),
 sec('landmarks','Named landmarks','Three places to begin.','Compare a cortical landmark, a medial temporal structure and a ventricle. The records below link to the corresponding anatomical entries, not to generic search results.',region_rows([REGIONS[0],REGIONS[3],REGIONS[5]])),
 sec('connections','Task associations','Move from geometry to behaviour.','An atlas location is the beginning of a question. A task association gives you a route into the literature, not a brain readout from the participant.',rows(('Performance','Compare the flanker task instructions with the canonical list of mapped entities.',ENTITY+'instrument-flanker','Inspect mapping'),('Anatomy','Pick the anterior cingulate entry and follow its exact dossier.',CASE,'Inspect anatomy'),('Evidence','Use the corresponding source catalogue entry to preserve provenance.',PAPER,'Inspect source'))),
 sec('phase-one','MindLink phase one','What is available now?','Brain is the first public phase of MindLink. The atlas, instruments, registry and source catalogue can be explored today. A personal neuroimaging upload and agent-led analysis workspace is planned, not available.',actions((product('mindlink'),'Read the MindLink roadmap'),(SOURCES,'Open the source catalogue'))+evidence())]
sections['mindlink']=[
 sec('phase-one','Phase one','Start with the public atlas.','Brain gives the project a spatial reference. The instrument guide supplies the behavioural question. Region dossiers connect the two, with an evidence trail you can inspect yourself.',rows(('01 / Brain','Locate a named anatomical structure and examine it in the atlas.','/brain/','Launch Brain'),('02 / Regions','Read a dossier for the selected structure and check its side and coordinates.','/regions/','Browse dossiers'),('03 / Instruments','Read the protocol before using a task as evidence for a specific construct.','/instruments/','Browse instruments'))),
 sec('memory-one','Memory 1','One identifier per entry.','A general structure, a sided instance and an instrument are not interchangeable. Memory 1 gives each a stable record so that a reference can point to the intended entity.',rows(('Structure','A parent concept can be cited without choosing a hemisphere.',ENTITY+'hippocampus','Hippocampus'),('Instance','The left-sided entry has its own dossier and a link back to its parent.',ENTITY+'hippocampus-left','Left hippocampus'),('Instrument','A task has a stable identifier and a list of mapped anatomical targets.',ENTITY+'instrument-flanker','Eriksen flanker'))),
 sec('memory-two','Memory 2','Find the source, not a substitute for it.','Memory 2 indexes books, research papers, region masters and connectivity sources. The public catalogue exposes titles or locators, record types and reference links; protected texts, scans and vectors are not downloads.',evidence()+actions((ARTICLE,'Open a paper record'),(PAPER,'Open a region-master record'))),
 sec('trace','Evidence trail','Keep a reproducible trail.','A reader should be able to reconstruct what you looked up without access to a private workspace. Save the instrument guide, the exact registry ID and the source record as separate references.',stages(('Describe the observation','Was it a timed response, an error or an item endorsement? Use the instrument’s own description.'),('Record the entity','Keep the canonical identifier and side when available. A broad concept is not a substitute for a specific atlas entry.'),('Cite the source','Follow references back to their original context. A catalogue hit alone does not establish causality.'))+actions((product('agents'),'Use the public research tools'))),
 sec('roadmap','Research roadmap','Neuroimaging is the next phase.','The proposed research workspace would bring uploaded neuroimaging data into an agent-assisted exploration of neural correlates of behaviour, emotion and thought. It is not accepting scans or running participant-level analyses today.',notes(('Available','Interactive anatomy, instrument protocols and public research metadata.'),('In development','Neuroimaging uploads and an agent-assisted research workspace.'),('Not a clinical service','A mapping or an instrument result is not an individual diagnosis or treatment recommendation.')))]
sections['studio']=[
 sec('workspace','Personal workspace','Begin with a site you own.','Sign in on the Nanonetes account origin to enter your own Studio. A new site receives a reserved Nanonetes address; knowing a site address does not grant editing rights.',sequence()+actions((STUDIO,'Open my Studio'),(STUDIO+'?new=1','Create a website'))),
 sec('components','Editing a page','From a component to a page.','Start with a page in your workspace. Choose a component that serves the content, change its copy and inspect the actual page before publishing.',notes(('Browse','The installed library is a snapshot of 10,595 components. Browse by category and subcategory.'),('Place','A placement belongs to your page. Edit that instance without rewriting the original component.'),('Inspect','Check the layout at a narrow width, follow links and read the page as a visitor before you publish.'))+actions((STUDIO,'Enter the editor'))),
 sec('drafts','Drafts & recovery','Saving is not publishing.','Autosave writes to your account’s draft. Recovery on the same device is separate from the server copy, and neither changes what a public visitor sees.',rows(('Autosave','Draft revisions prevent an older tab from silently overwriting a newer version.',STUDIO,'Open workspace'),('Recovery','Encrypted browser recovery is tied to the signed-in member. It is not a substitute for waiting for a server save.',STUDIO,'Return to my draft'),('Publication','Review the draft and publish explicitly. A published revision and the current draft can differ.',product('agents')+'#drafts','Agent draft limits'))),
 sec('embeds','Instrument embeds','Offer a task without collecting its answers.','Add an instrument through Studio’s instrument picker or use the public embed URL. The visitor opens Nanonetes to run the task; the website owner does not receive results from an ordinary embed.',snippet()+actions((P+'embed/flanker','Preview the real embed'),('/instruments/flanker/','Read the guide'),(PRIVACY,'Participant privacy'))),
 sec('domains','Addresses & domains','A reserved address is not a published site.','A generated address ends in -wn.nanonetes.com. An owner must publish before it serves the site. Connecting a domain you already own requires separate provider verification.',stages(('Prove control','Use the workspace instructions for the DNS ownership challenge. A hostname typed into a form is not proof.'),('Check routing and HTTPS','DNS, provider acceptance, an active certificate and an end-to-end route check must all agree.'),('Keep using the generated address','Custom-domain activation remains pending provider access. Do not direct visitors to an unverified custom hostname.'))+actions((STUDIO,'Manage my sites')))]
sections['agents']=[
 sec('connect','Connect a client','One public MCP endpoint.','Configure a Streamable HTTP client with the endpoint below. The public research tools do not need an account or a project key. Try a read-only request before connecting your own client.',console()),
 sec('tools','Public tools','From search to a stable reference.','Use search to discover an identifier and a record lookup to cite it. The instrument directory also returns canonical guide URLs, so an agent does not need to invent a link.',notes(('list_instruments','Find runnable tasks by name, group or identifier. Use the returned guide URL.'),('search_knowledge','Choose entity or source and supply a query. The response is public metadata, not passages from a book.'),('get_knowledge_record','Pass the collection and identifier returned by search. Keep the stable URL in the research note.'))+actions((SKILL+'mindlink/SKILL.md','Read the research skill'),(FACTS,'Browse the same data'))),
 sec('drafts','Scoped draft tools','Give a key to one site, not an account.','A Studio owner can issue a seven-day key for a single member site. Keep it in the client’s secret configuration, never in a prompt, URL or public page.',stages(('Read first','read_site_draft returns the page and its current revision. Preserve unrelated text and structure.'),('Save against that revision','save_site_draft writes only the authorized page draft. On conflict, read the new revision and reconcile changes.'),('Hand back to the owner','The owner reviews the page in Studio. The key cannot publish, inspect the private client directory or read participant results.'))+actions((SKILL+'webnetes/SKILL.md','Read the draft skill'),(STUDIO,'Manage project keys'))),
 sec('client','Local adapter','Connect a stdio-only host.','The Node adapter reads JSON-RPC messages on standard input and forwards them to the same HTTP endpoint. Use Node 22 or later. Download and inspect the adapter, then point your host at its local path.',code('node /absolute/path/agent-bridge.mjs')+notes(('Public lookup','Start without WEBNETES_PROJECT_KEY. The public research tools remain available.'),('Private draft editing','Set WEBNETES_PROJECT_KEY only in the host’s secret environment for the authorized site. Revoke it in Studio when finished.'))+actions((P+'agent-bridge.mjs','Open adapter source'))),
 sec('skills','Skills & boundaries','Choose the skill for the job.','These are the actual skill documents. A research agent can use the same public catalogue as a reader. An editing agent works with an owner’s authorization, not with a participant’s data.',access())]
sections['pricing']=[
 sec('plans','Plan comparison','Five proposed plans. No checkout.','Free is the starting point. The paid tiers describe a proposed monthly model, not purchasable features or promises of access. Local equivalents, where available, use a published exchange rate.','<div class="prices" id="prices"><!--PRICES--><!--/PRICES--></div>'),
 sec('free','Public access','What you can use today.','Start with a task or open a record without subscribing. An account is for keeping supported results and working on your own sites; it is not a requirement for reading the public evidence.',paths()),
 sec('practice','For practices','Separate a practice site from patient data.','A public practice site can point visitors to a task. That does not turn it into a results dashboard or give the practice access to the visitor’s private run.',who()),
 sec('research','For research teams','Evaluate the evidence before a plan.','Compare public records, task protocols and agent access now. Cohort workspaces, research exports and institutional governance listed as proposed are not unlocked by clicking a subscription control.',rows(('Evidence','Inspect actual public source metadata and follow the reference.',SOURCES,'Source catalogue'),('Tools','Connect a read-only client to the public knowledge endpoint.',AGENT,'Explore MCP'),('Requirements','Discuss a lab or institutional requirement directly. No checkout or billing data is collected.','mailto:dwikaljit@gmail.com?subject=Research%20at%20Nanonetes','Write to Nanonetes'))),
 sec('questions','Pricing questions','Before you choose.','Access, currency display and billing are independent. Here is how to read the comparison.',faq(('Can I subscribe today?','No. Paid controls are deliberately disabled. There is no checkout, payment collection or charge.'),('Why is a local price approximate?','The page uses a published exchange-rate snapshot and the request country where supported. The USD base is the reference; this is not a binding quote.'),('Do I need to subscribe to use Brain?','No. The public atlas, region dossiers and research catalogue are available without a paid subscription.'),('Does a team plan provide access to someone else’s results?','No. A proposed plan is not permission to view another account or bypass participant consent.'))+actions((PRIVACY,'Read the data policy')))]
sections['home']=[
 sec('instruments','Instruments','Measure behaviour, one response at a time.','An instrument begins with a specific instruction. For the Eriksen flanker task, five arrows appear together. Your job is to answer for just one of them.',trial()+actions((product('instruments'),'Explore Instruments'),('/instruments/run/#flanker','Run the full task'))),
 sec('library','Instrument families','Find the right starting point.','The library has six families. Open one to see example protocols, timing and the measure each task reports. The full overview lets you search all 51.',catalog()+actions((product('instruments')+'#directory','Search every instrument'),('/instruments/','Open the native library'))),
 sec('regions','Regions','Give the observation an anatomical address.','A task result and an anatomical location are different kinds of evidence. Use a region dossier to inspect the named structure, its coordinates and its recorded associations.',region_rows(REGIONS[:4])+actions((product('regions'),'Explore Regions'),('/regions/','All region dossiers'))),
 sec('brain','Brain','An atlas you can turn in your hands.','Inspect the cortical surface from three directions here. In the full atlas you can rotate the model, isolate structures, change views and follow a named region into its dossier.',plate()+actions(('/brain/','Launch Brain'),(product('brain'),'Read the atlas guide'))),
 sec('mindlink','MindLink','From the atlas to the evidence.','Brain is phase one of MindLink. The identifier registry and the literature catalogue are public today; neuroimaging upload and an agent-assisted research workspace are in development.',notes(('Memory 1 / entities','Anatomical structures, instruments and cognitive constructs receive stable identifiers.'),('Memory 2 / sources','Books, papers and region dossiers have public metadata and reference links, not downloadable full texts or vectors.'),('Research roadmap','No scan upload, individual neural readout or diagnosis is offered here.'))+actions((product('mindlink'),'Explore MindLink'),(FACTS,'Memory 1'),(SOURCES,'Memory 2'))),
 sec('evidence','Research records','Inspect a real record.','Look up an instrument, structure or source. Save the link to the specific entry, not just the search page, so another reader can follow your trail.',evidence()+f'<p class="caption">{counts["entities"]:,} canonical entities · {counts["sources"]:,} source records</p>'+actions((CASE,'Example anatomical entry'),(ARTICLE,'Example paper'))),
 sec('sharing','Private & shared results','Choose who receives the observation.','Trying a task, saving a personal result and accepting a research invitation are three separate choices. Only an explicit adult opt-in starts sending observations to the named recipient.',who()+actions((PRIVACY,'Data and sharing'))),
 sec('studio','Webnetes Studio','Make a home for your practice.','Build a website for a practice, lab or research group. Start in an owner-only workspace, add instruments and review a draft before deciding to publish. The private client portfolio is separate.',sequence()+actions((product('studio'),'Explore Studio'),(STUDIO,'Enter my workspace'))),
 sec('agents','Agent Skills & MCP','Give an agent a source it can cite.','A public research client can look up instruments and canonical records. A separate, site-specific Studio key can authorize draft edits, but never publication or participant access.',console()+actions((AGENT,'Explore skills and tools'),(SKILL+'mindlink/SKILL.md','Read the research skill'))),
 sec('contact','Access & contact','Three ways in.','Whether you practise, research or build software, start with the public tools. For practice publishing, research collaboration or investment enquiries, write directly to Nanonetes.',paths()+actions((PRICES,'View proposed pricing'),('mailto:dwikaljit@gmail.com?subject=Nanonetes','Contact Nanonetes')))]

def draft_example():
    return '<div class="example" data-draft-example><p class="instrument-label">Local example / no account data</p><label class="search-label">Draft page title<input maxlength="80" value="Practice information" data-draft-title></label><dl class="definitions"><div><dt>Draft preview</dt><dd data-example-preview>Practice information</dd></div><div><dt>Visitor-facing title</dt><dd>Practice information</dd></div></dl><p class="caption">Edit the title above. Only the draft preview changes. This example is never saved or published.</p></div>'

def mapping_rows():
    examples=[]
    for slug in ['flanker','nback','who5']:
        i=next(it for it in items if it['id']==slug);m=links['instruments'][slug];examples.append((i['name'],f'{m["pairs"]} recorded associations across {m["regions"]} region keys in the instrument index. Read the protocol to see what the participant actually does.',i['url'],'Read protocol'))
    return rows(*examples)

sections['instruments'].append(sec('compare','Compare measures','Same library, different observations.','A count of literature associations is not a ranking of diagnostic value. Compare these task records with their guides: they ask for different actions and produce different kinds of observations.',mapping_rows()+actions((product('regions'),'Read about anatomical mappings'))))
sections['regions'].append(sec('instances','Structure or instance?','Preserve the side when you cite.','Searching for a structure can return both a general concept and a more specific atlas instance. A reader following your citation should land on the one you actually examined.',rows(('Parent entity','Use the general record when discussing the structure without reference to a side.',ENTITY+'hippocampus','General structure'),('Left instance','Use the left-sided instance when referring to the coordinate and dossier attached to it.',ENTITY+'hippocampus-left','Left-sided instance'),('Dossier','Read the atlas entry before attributing an observation to a specific location.','/regions/hi-l/','Read the dossier'))))
sections['brain'].append(sec('surface','About the surface','An average surface, not a personal scan.','The cortical plates come from the atlas’s FreeSurfer fsaverage pial surface. They show population-average folding. The named structures and page references in the atlas draw on Mai, Majtanik and Paxinos, Atlas of the Human Brain, fourth edition.',notes(('Surface','A mesh describes shape. Lighting in these projections reveals folds; it does not encode activity or a task score.'),('Coordinates','Atlas coordinates identify locations in a reference space, not measurements taken from a particular visitor.'),('Next reading','To study a named structure, cite its entity or dossier rather than a screenshot of the surface.'))+actions((ENTITY+'cerebral-cortex','Cortical record'),('/regions/','Choose a dossier'))))
sections['mindlink'].append(sec('source-types','Inside the source catalogue','What exactly is indexed?','Source records and passages are different units. One book may yield many indexed passages but remains one source. These counts describe the public projection; they do not grant access to the underlying texts.',rows(*[(label,f'{counts["sourceTypes"][kind]:,} records in this collection. '+desc,SOURCE+id,cta) for kind,label,desc,id,cta in [('book','Books','Open a book locator as a starting point for reading.','c6cdaacbc078116c90f377','Example book'),('paper','Research papers','A reference can point you to the external source.','5c8239d0336275051617f9','Example paper'),('region-master','Region masters','Use a regional source record alongside its anatomical dossier.','c9b486a1aba75945696efa','Example region master')]])+f'<p class="caption">The catalogue also includes {counts["sourceTypes"]["connectome"]} connectivity sources. {counts["contentPassages"]:,} non-bibliographic passages are indexed internally; the public feature exposes metadata only.</p>'))
sections['studio'].append(sec('draft-example','Try a draft edit','Two views of the same page.','Change the sample title below. The visitor-facing title stays put because an edit is not a publication. Your actual website has the same distinction between a working draft and the published revision.',draft_example()+actions((STUDIO,'Open a real workspace'))))
sections['agents'].append(sec('request','Request anatomy','An inspectable, read-only call.','This request looks up one canonical entity. It asks neither for a project key nor for personal data. The returned record can be compared with the same entry in the public catalogue.',code(json.dumps({'jsonrpc':'2.0','id':1,'method':'tools/call','params':{'name':'get_knowledge_record','arguments':{'collection':'entity','id':'hippocampus'}}},indent=2))+actions(('#connect','Try a live lookup'),(ENTITY+'hippocampus','Compare the public record'))))
sections['pricing'].append(sec('estimate','Budget illustration','Compare a proposed monthly budget.','Choose a proposed plan and a number of months. The illustration uses the displayed monthly amount. It does not include tax, discounts or a billing agreement; it cannot create a subscription.','<div class="example" data-estimate><div class="search-evidence"><label>Plan<select data-plan></select></label><label>Months<select data-months>'+''.join(f'<option>{m}</option>' for m in [1,3,6,12])+'</select></label></div><output class="estimate-result" aria-live="polite"></output><p class="caption">Illustration only. No charge or checkout.</p></div>'+actions(('#plans','Read the plan descriptions'))))
def deep_home():
    def panel(title, prose, *targets):
        return f'<h3>{E(title)}</h3><p>{E(prose)}</p>'+actions(*targets)
    region_cases=[]
    selected=[(id,record(id)['links'][0]) for id in REGIONS[:4]]
    landmarks=[regions[url.split('/')[-2]] for _,url in selected]
    for i,((id,url),r) in enumerate(zip(selected,landmarks)):
        title=r['name'];values=''.join(f'<div><dt>{axis}</dt><dd>{v}</dd></div>' for axis,v in zip('XYZ',r['mni']))
        dots=''.join(f'<circle class="{"chosen" if j==i else "landmark"}" cx="{116+point["mni"][0]}" cy="{84-point["mni"][1]}" r="{6 if j==i else 3}"/>' for j,point in enumerate(landmarks))
        plot=f'<figure class="coordinate-plot"><svg viewBox="0 0 232 120" aria-hidden="true"><path d="M116 8V112 M25 84H207"/>{dots}</svg><figcaption>X by Y · relative position in MNI space</figcaption></figure>'
        readout=f'<div><p class="instrument-label">MNI coordinates / mm</p><h3>{E(title)}</h3><dl class="axes">{values}</dl>'+actions((url,'Read the region dossier'),(ENTITY+id,'Open the exact registry entry'))+'</div>'
        region_cases.append((title,f'<div class="region-coordinate">{readout}{plot}</div>'))
    evidence_cases=[
        ('An instrument',panel('Eriksen flanker','Start with the instrument record. Its mapped entities are references to investigate, not a scan or diagnosis.',(ENTITY+'instrument-flanker','Read the instrument record'),('/instruments/flanker/','Read the protocol'))),
        ('A structure',panel('Anterior cingulate gyrus','The selected midline entry names the specific anatomical instance. Its dossier and sources are separate records.',(CASE,'Read the registry entry'),('/regions/cg-m/','Read the dossier'))),
        ('A source',panel('Research metadata','The region-master entry points to the anatomical literature. The public index also carries individual paper records and their available links.',(PAPER,'Open the region master'),(ARTICLE,'Open an example paper'))),
    ]
    sharing_cases=[
        ('Ordinary visit',panel('You run the task. The link sender sees nothing.','An ordinary link does not deliver your activity to the person who sent it.',('/instruments/who5/','Read the WHO-5 guide'))),
        ('Private account',panel('A result can stay with you.','Sign in to keep supported completed results across devices. A guest run is not an account backup.',(ACCOUNT,'Your results'))),
        ('Research invitation',panel('The recipient is named before you choose.','Adults who explicitly opt in can share numeric observations, including incomplete runs, with that recipient. This comparison does not send or collect anything.',(ASSIGN,'Invitation console'))),
    ]
    contact_cases=[
        ('Clinical work',panel('Read a guide, then try the task privately.','Compare the question you are asking with what the instrument actually measures.',('#instruments','Try a practice trial'),(product('instruments'),'Browse instrument families'))),
        ('Research',panel('Follow a claim to its record.','Start with a named entity, compare the literature, or connect a read-only research client.',('#evidence','Trace a research record'),(AGENT,'Read the agent guide'))),
        ('Build a site',panel('Edit a draft without changing a public page.','A practice, lab or site owner can review a draft before publishing. The public site and working draft are different versions.',('#publication','Try a draft edit'),(product('studio'),'Discover Studio'))),
    ]
    editors={
        'library': catalog(True)+actions((product('instruments')+'#directory','Explore protocols and privacy'),('/instruments/','Open the native library')),
        'regions': compare('Compare region records',region_cases)+actions((product('regions'),'Explore Regions'),('/regions/','All region dossiers')),
        'evidence': compare('Trace a research record',evidence_cases)+evidence()+f'<p class="caption">{counts["entities"]:,} canonical entities · {counts["sources"]:,} source records</p>',
        'sharing': compare('Compare result recipients',sharing_cases)+actions((PRIVACY,'Data and sharing')),
        'contact': compare('Choose a starting point',contact_cases)+actions((PRICES,'View proposed pricing'),('mailto:dwikaljit@gmail.com?subject=Nanonetes','Contact Nanonetes')),
    }
    return [(id,label,title,lead,editors.get(id,body)) for id,label,title,lead,body in sections['home']]


sections['home'].insert(-1,sec('publication','Draft & publication','What will a visitor actually see?','A working draft is private even after autosave. Try editing the sample title, then compare the two versions. On a real site, the owner chooses when the visitor-facing page changes.',draft_example()+actions((product('studio')+'#domains','How site addresses work'),(product('studio')+'#drafts','Autosave and recovery'))))

heroes={
 'home':('Field guide / Nanonetes','Neurotech &amp; psytech,<br>built for the clinic.','Turn the atlas. Try an instrument. Follow the evidence. Bring what you learn to a practice or research site.',[],orbit_surface),
 'instruments':('01 / Behavioural measurement','The instrument<br>library.','Choose a behavioural task or a self-report scale. Read its protocol, try a practice response and see where a completed result goes.',[('/instruments/','Open the library'),('#directory','Find an instrument')],lambda:sample('Library / at a glance',[('Runnable instruments',str(len(items))),('Families',str(len({r['group'] for r in items}))),('First example','Flanker')],'Public protocols · browser-native tasks')),
 'regions':('02 / Anatomical dossiers','Regions, in<br>context.','Follow a named structure from its atlas coordinates to associated tasks and literature. Keep the exact anatomical entry with the reference.',[('/regions/','Open the directory'),('#case','Follow an example')],plate),
 'brain':('03 / Spatial anatomy','Explore the<br>human brain.','Move between surface, slice and structure in the interactive atlas. Brain is the first public phase of MindLink.',[('/brain/','Launch the atlas'),('#navigate','How to explore')],plate),
 'mindlink':('04 / Computational neuroscience','MindLink.','A public path from a behavioural question to anatomy and literature. Two distinct memories keep track of what a thing is and where the evidence comes from.',[('/brain/','Open phase one'),('#roadmap','Research roadmap')],lambda:sample('Index / public projection',[('Entities',f'{counts["entities"]:,}'),('Sources',f'{counts["sources"]:,}'),('Phase one','Brain')],'Two catalogues · distinct record types')),
 'studio':('05 / Practice publishing','Webnetes<br>Studio.','Build a website for your practice or lab. Edit in your own workspace, embed an instrument and decide when a draft becomes public.',[(STUDIO,'Enter my Studio'),('#embeds','See an instrument embed')],lambda:sample('Site lifecycle',[('01 / Edit','Draft'),('02 / Inspect','Preview'),('03 / Release','Publish')],'Only publication changes the visitor-facing site.')),
 'agents':('06 / Developer tools','Agent Skills<br>&amp; MCP.','Let an agent look up a public research record or help edit one private website. Those are different permissions. Start with a real public request.',[('#connect','Try the endpoint'),('#skills','Get the skills')],lambda:sample('Tool discovery / MCP',[('Transport','HTTP'),('Public tools','03'),('Scoped draft tools','02')],'Stateless Streamable HTTP · JSON-RPC 2.0')),
 'pricing':('07 / Access','Plans &amp;<br>pricing.','Explore Nanonetes for free. Compare the proposed monthly plans for individual practices, research teams and institutions. Billing is not enabled.',[('#plans','Compare plans'),('#free','What is free now?')],lambda:sample('Subscription status',[('Available','Free'),('Paid tiers','Proposed'),('Checkout','Not enabled')],'No payment details are requested.'))}

def start_links():
    entries = [
        ('/instruments/', 'Open the instruments', f'{len(items)} tasks and scales'),
        ('/brain/', 'Explore Brain', 'Interactive 3D atlas'),
        (product('studio'), 'Discover Studio', 'Publish a practice or lab site'),
    ]
    return '<nav class="start-links" aria-label="Start exploring"><ul>'+''.join(
        f'<li><a href="{E(url)}"><span>{E(label)}</span><small>{E(detail)}</small><span aria-hidden="true">↗</span></a></li>'
        for url,label,detail in entries
    )+'</ul></nav>'


def header():
    return site_nav(active.strip() if False else '')

def rail(k):
    nav='<span class="rail-label">Platform index</span>'+''.join(f'<a href="{product(d)}"'+(' aria-current="page"' if d==k else '')+f'><small>{i:02}</small>{E(v[0])}</a>' for i,(d,v) in enumerate(domains.items(),1));chapters='<span class="rail-label">On this page</span>'+''.join(a('#'+s[0],s[1]) for s in sections[k]);return '<aside class="rail"><details open><summary>Browse domains &amp; chapters</summary><nav aria-label="Field guide index">'+a('/','Overview')+nav+chapters+'</nav></details></aside>'
def page(k):
    eyebrow,title,lead,cta,figure=heroes[k];name='Overview' if k=='home' else domains[k][0];url='/' if k=='home' else product(k);ptitle='Nanonetes — Neurotech & psytech, built for the clinic' if k=='home' else name+' · Nanonetes';h=site_nav('' if k=='home' else k)
    chapters=deep_home() if k=='home' else sections[k]
    content=''.join(f'<section class="chapter" id="{id}" aria-labelledby="h-{id}"><header class="chapter-head"><p class="folio">{i:02} <span>/</span> {E(label)}</p><h2 id="h-{id}">{E(t)}</h2><p class="intro">{E(l)}</p></header>{body}</section>' for i,(id,label,t,l,body) in enumerate(chapters,1))
    cover_copy=f'<h1 id="page-title">{title}</h1><p class="deck">{E(lead)}</p>'
    cover_paths=actions(('#instruments','Try a task'))+start_links()
    cover_grid=(f'<div class="cover-copy">{cover_copy}</div>{figure()}<div class="cover-paths">{cover_paths}</div>' if k=='home' else f'<div class="cover-copy">{cover_copy}{actions(*cta)}</div>{figure()}')
    home_script=f'<script type="module" src="{P}surface.js"></script><script defer src="{P}explore.js"></script>' if k=='home' else ''
    home_style=f'<link rel="stylesheet" href="{P}explore.css">' if k=='home' else ''
    nextk='instruments' if k=='home' else list(domains)[(list(domains).index(k)+1)%len(domains)];return f'''<!doctype html>
<html lang="en" data-zcode-design><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{E(ptitle)}</title><meta name="description" content="{E(lead)}"><link rel="canonical" href="https://www.nanonetes.com{url}"><meta property="og:title" content="{E(ptitle)}"><meta property="og:description" content="{E(lead)}">{icon}<script type="importmap">{{"imports":{{"https://www.gstatic.com/firebasejs/10.12.2/":"/platform/sdk/10.12.2/"}}}}</script><script src="/platform/theme.js"></script><link rel="stylesheet" href="/platform/guide.css">{site_nav_assets()}{home_style}<script defer src="/platform/menu.js"></script></head>
<body data-guide="{k}"><a class="skip" href="#main">Skip to content</a>{h}<div class="spread">{rail(k)}<main id="main"><section class="cover" aria-labelledby="page-title"><div class="cover-top"><span>{E(eyebrow)}</span></div><div class="cover-grid">{cover_grid}</div><div class="cover-foot"><span>{'Platform guide' if k=='home' else E(name)+' guide'}</span>{a('#'+sections[k][0][0],'Start with '+sections[k][0][1].lower()+' ↓')}</div></section>{content}<footer><p class="folio">Continue exploring</p><h2>{a(product(nextk),domains[nextk][0]+' →')}</h2>{actions((ACCOUNT,'Your account'),(PRIVACY,'Data and sharing'),('mailto:dwikaljit@gmail.com','Contact'))}<p class="caption">nanonetes · Cognitive modelling, computational neuroscience and psychology</p></footer></main></div>{dialog}<script src="/assets/brand/firebase-config.js"></script><script type="module" src="/assets/brand/auth.js"></script>{home_script}</body></html>'''

if __name__=='__main__':
    (Path(__file__).resolve().parents[1]/'workers/platform/site-nav.generated.ts').write_text(site_nav_ts())
    dest=OUT/'guides';dest.mkdir(exist_ok=True)
    for k in heroes:
        path=OUT/'home.html' if k=='home' else dest/(k+'.html');path.write_text(page(k)+'\n');print(path.relative_to(ROOT),len(sections[k]),'chapters')
