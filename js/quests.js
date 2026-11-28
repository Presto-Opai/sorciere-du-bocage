// ============================================================
//  QUESTS.JS — Moteur de quêtes + toutes les quêtes
//  main : quête principale · major : quêtes majeures · minor : petites quêtes
//
//  Presque chaque étape peut se résoudre de plusieurs façons, selon la voie
//  de la sorcière. Une condition s'écrit `req` :
//    { parole:5 }  { sorts:4 }  { baton:3 }  { discret:4 }  { potions:4 }
//    { item:'miel', qty:3 }  { sous:30 }  { spell:'sommeil' }  { flag:'x' }  { rep:['mairie', 8] }
//  `reqAny:[...]` : il suffit d'en remplir une.  `alts:[...]` : autres façons de passer l'étape.
// ============================================================

const Q = {};

// ------------------------------------------------------------------ helpers de contenu
const S = () => G.state;
const flag = f => !!S().flags[f];
const setFlag = (f, v) => { S().flags[f] = v === undefined ? true : v; G.questEvent && G.questEvent('flag'); };
const doneQ = id => S().quests[id] && S().quests[id].status === 'done';
// la quête `qid` a-t-elle atteint (ou dépassé) l'étape `sid` ?
const reached = (qid, sid) => {
    const q = S().quests[qid]; if (!q) return false;
    if (q.status === 'done') return true;
    return q.stage >= Q[qid].stages.findIndex(st => st.id === sid);
};
// preuves réunies contre Lecœur (pour le conseil municipal)
const PREUVES = { preuve_contrat:'le contrat des chauffeurs', preuve_forgeron:'le témoignage du maréchal', preuve_secret:'les projets de Lecœur, de sa bouche ou de sa main', preuve_firmin:'le témoignage de Firmin', preuve_nicolas:'les aveux du Grand Nicolas' };
const preuves = () => Object.keys(PREUVES).filter(flag).length;
const spawnAround = (type, count) => { const p = S().player; for (let i = 0; i < count; i++) G.spawnEnemy(type, p.x + G.irand(-3, 3), p.y + G.irand(-3, 3), { quest:true }); };
// déplacer un personnage près d'un point, sans le poser sur un autre
const moveNpc = (id, x, y) => {
    const taken = new Set(G.npcs.filter(n => n.id !== id).map(n => n.x + ',' + n.y));
    const p = G.findSpot(G.maps.world, x, y, { noRoad:true, taken });
    G.npcSet(id, { hidden:false, x:p.x, y:p.y });
};
// combien de noyés se lèvent la nuit de la Saint-Jean : la messe des moines en apaise, l'assèchement voté en réveille
const noyesN = () => 6 - (doneQ('t_messe') ? 2 : 0) + (flag('lecoeur_demasque') ? 0 : 2);

// ================================================================== QUÊTE PRINCIPALE
Q.main = {
    title: 'Hazéline', kind: 'main',
    stages: [
        // ---------------------------------------------------- Acte I
        { id:'arrivee', act:'Acte I — L\'apprentie', text:'Parler à la Mère Hamel, devant sa chaumière au bord du marais.',
          obj:{ t:'talk', npc:'herboriste', topic:'Bonjour. Je suis l\'apprentie que vous avez fait demander.', lines:[
            'Ah. Te voilà donc. Approche, que je te voie. Tu as les mains qui sentent la terre : c\'est bon signe.',
            'Je suis la Mère Hamel. Ici, on dit « la sorcière du marais ». On vient me trouver la nuit pour une fièvre ou une vache tarie, et le jour on se signe sur mon passage.',
            'Ce marais, derrière moi, c\'est le Grand Hazé. Dessous dort un prieuré englouti, avec sa cloche : Hazéline. Quand elle sonne, les noyés se lèvent.',
            'Elle n\'a plus de battant depuis cinq siècles. Pourtant, à la Toussaint, elle a tinté toute seule : quelqu\'un, quelque part, l\'appelait. Je l\'ai fait taire. J\'y ai laissé mes jambes et la moitié de mon fluide. Le fluide, c\'est ce qui te picote le bout des doigts quand tu jettes un sort.',
            'Voilà pourquoi il me faut une apprentie. Ma vieille cabane du Bois de la Mousse, au nord, est à toi. Elle tombe en ruine, mais il y a un chaudron, un potager, et personne pour te regarder faire.',
            'Prends mon bâton de houx et ma chandelle. Et noue ce fil rouge à ton poignet : il prendra un coup à ta place, de temps en temps.',
            'Une chose encore. On ne brûle plus les sorcières, mais on les dénonce. Jette tes sorts loin des regards, ou les gendarmes de Briouze s\'intéresseront à toi.',
            'Va. Monte vers le nord, par Les Tourailles. Et répare-moi ce toit.' ] },
          done: () => { G.give('houx', 1, true); G.give('chandelle', 1, true); G.give('fil_rouge', 1, true);
                        S().equip.baton = 'houx'; S().equip.lumiere = 'chandelle'; S().equip.charme = 'fil_rouge';
                        G.notify('Équipé : bâton de houx, chandelle, fil rouge.', 4, '#E8C850');
                        G.notify('Le losange ◆ de la boussole, en haut, montre où aller. [M] : la carte. [J] : le journal.', 9, '#BFE0FF'); } },
        { id:'cabane', text:'Gagner la cabane du Bois de la Mousse (au nord, par Les Tourailles).', obj:{ t:'reach', at:'cabin', r:1 } },
        { id:'reparer', text:'Réparer la cabane : ramasser bois et pierres dans le clos, puis bâtir devant la porte (8 bois, 4 pierres).',
          obj:{ t:'build', module:'toit' } },
        { id:'onguent', text:'Préparer un onguent de consoude au chaudron (consoude + miel). La consoude pousse dans le clos et aux lisières.', obj:{ t:'brew', item:'onguent' },
          done: () => G.say(null, ['Sous le chaudron, coincé entre deux pierres, un billet de la Mère Hamel :',
              '« Si tu lis ceci, c\'est que tu sais allumer un feu. La nuit où Hazéline a sonné, j\'ai arraché trois pages de mon grimoire et je les ai cachées, pour qu\'on ne me les prenne pas toutes d\'un coup. »',
              '« Une chez les fées, sous la Roche d\'Oëtre. Une sous la pierre de la Croix des Quatre-Chemins — de nuit seulement. Une chez ma petite-fille Rose, au moulin. Je n\'ai plus les jambes. Va les chercher : elles sont pour toi. »']) },
        { id:'pages', text:'Retrouver les trois pages arrachées du grimoire. Chacune vous apprendra un sort.', obj:{ t:'multi', parts:[
            { t:'interact', at:'lm:grotte', label:'Fouiller la Grotte aux Fées', desc:'à la Grotte aux Fées, sous la Roche d\'Oëtre (au nord-est)', item:'page1', learn:'mauvais_oeil',
              lines:['Au fond de la grotte, un nid de goubelins plein de boutons, de cuillères et de dés à coudre. La page est dessous. Trois paires d\'yeux jaunes vous regardent.'],
              options:[
                { text:'Plonger la main dans le nid, et tant pis pour eux.', act: () => spawnAround('goubelin', 3),
                  lines:['Vous arrachez la page. Les goubelins piaillent et vous sautent dessus !', '« Le mauvais œil ». Les mots s\'impriment dans votre tête.'] },
                { req:{ parole:3 }, text:'Marchander : « Une page qui ne brille pas, contre trois boutons de nacre qui brillent. »',
                  lines:['Les goubelins se consultent. Le plus gros tend la page du bout des doigts et rafle les boutons de votre manche.', '« Le mauvais œil ». Les mots s\'impriment dans votre tête.'] },
                { req:{ discret:3 }, text:'Attendre sans bouger qu\'ils s\'endorment, puis tirer la page tout doucement.',
                  lines:['Une heure, immobile dans le noir. Un ronflement, puis trois. La page glisse sans un bruit.', '« Le mauvais œil ». Les mots s\'impriment dans votre tête.'] },
                { req:{ item:'miel' }, text:'Poser un pot de miel à l\'entrée de la grotte, et se servir pendant qu\'ils se battent.',
                  lines:['Ils se jettent sur le pot en se mordant les oreilles. Vous prenez la page et vous sortez à reculons.', '« Le mauvais œil ». Les mots s\'impriment dans votre tête.'] },
              ] },
            { t:'interact', at:'lm:croix', label:'La pierre au pied de la croix', desc:'à la Croix des Quatre-Chemins, la nuit (à l\'ouest)', when:'night', item:'page2', learn:'sel_seuil',
              lines:['Minuit à la croisée des chemins. Sous la pierre plate, un coin de papier dépasse. Et dans l\'ombre de la croix, deux yeux rouges : un chien noir garde la place.'],
              options:[
                { text:'Soulever la pierre quand même.', act: () => spawnAround('chien_noir', 2),
                  lines:['La page sent le soufre. Le chien noir gronde, et un autre lui répond dans votre dos !', '« Le sel du seuil ». Vous savez maintenant tracer le cercle.'] },
                { req:{ baton:3 }, text:'Frapper la terre du bâton, trois fois : « Arrière ! »',
                  lines:['Le chien noir couche les oreilles, recule d\'un pas, de deux, et se fond dans la haie.', '« Le sel du seuil ». Vous savez maintenant tracer le cercle.'] },
                { req:{ sorts:3 }, text:'Soutenir le regard du chien noir jusqu\'à ce qu\'il baisse les yeux.',
                  lines:['Vous ne cillez pas. Lui, si. Il s\'en va en rasant le talus.', '« Le sel du seuil ». Vous savez maintenant tracer le cercle.'] },
                { req:{ discret:3 }, text:'Faire le tour par le fossé, sous le vent, et glisser la main sous la pierre.',
                  lines:['Le chien noir hume l\'air du mauvais côté. Quand il se retourne, vous êtes déjà loin.', '« Le sel du seuil ». Vous savez maintenant tracer le cercle.'] },
                { req:{ item:'sel_benit' }, text:'Jeter une poignée de sel bénit entre le chien et vous.',
                  lines:['Le sel grésille sur le chemin. Le chien noir n\'ose pas le franchir.', '« Le sel du seuil ». Vous savez maintenant tracer le cercle.'] },
              ] },
            { t:'talk', npc:'rose', topic:'Ta grand-mère m\'envoie chercher une page de son grimoire.', desc:'auprès de Rose Hamel, au moulin (au sud-est)', item:'page3', learn:'brume',
              lines:['Alors c\'est toi, l\'apprentie ! Grand-mère me l\'a confiée la nuit de la Toussaint. Je l\'ai cachée dans le grain.',
                     'Tiens. Et dis-lui que je viendrai la voir. Bientôt.', '« L\'écheveau de brume ». Vous sentez le marais dans vos doigts.'] },
          ] } },
        { id:'pages_rendues', text:'Retourner voir la Mère Hamel avec les trois pages.',
          obj:{ t:'talk', npc:'herboriste', topic:'J\'ai retrouvé les trois pages.', lines:[
            'Les trois... Tu as fait vite. Plus vite que moi à ton âge.',
            'Garde-les dans ta tête, pas dans ta poche. Les pages, ça se vole. La mémoire, moins.',
            'Tiens, prends mon chapeau. Je ne sors plus guère. Mais attention : avec ça sur la tête, tout le monde saura ce que tu es.',
            'Autre chose. Maître Jouenne, le maire d\'Athis, me fait demander. Je n\'irai pas : c\'est à l\'autre bout du pays. Vas-y à ma place.' ] },
          done: () => { ['page1','page2','page3'].forEach(p => G.take(p, 1)); G.give('chapeau_pointu', 1); G.rep('cercle', 10); G.gainXp(60); } },
        // ---------------------------------------------------- Acte II
        { id:'maire', act:'Acte II — Le filateur de Flers', text:'Aller voir Maître Jouenne, le maire, à Athis (tout à l\'ouest).',
          obj:{ t:'talk', npc:'maire', topic:'La Mère Hamel m\'envoie.', lines:[
            'Ah. L\'apprentie. Bon. Asseyez-vous.',
            'Un certain Monsieur Lecœur, filateur à Flers, rachète toutes les terres autour du Grand Hazé. La ferme Lerebours, déjà. Ceux qui refusent de vendre reçoivent la visite de brigands, la nuit.',
            'Il veut assécher le marais. Il parle de progrès. Il dîne avec le sous-préfet. Il veut ma place, je le sais.',
            'Et il pose des questions sur la Mère Hamel. Beaucoup de questions. Il est à Athis aujourd\'hui, sur la place. Allez donc voir ce qu\'il a dans le ventre.' ] },
          done: () => G.rep('mairie', 5) },
        { id:'lecoeur_rencontre', text:'Rencontrer Monsieur Lecœur, à Athis.',
          obj:{ t:'choice', npc:'lecoeur', topic:'Bonjour, monsieur.', noLeave:true, lines:[
            'Mademoiselle. On m\'a dit que vous étiez... l\'élève de la vieille du marais.',
            'Ce marais est une honte : des fièvres, des noyés, des superstitions. Je vais l\'assécher. Ce sera une prairie avant l\'été.' ],
            options:[
              { text:'« Le marais ne vous appartient pas tout entier, monsieur. »', act: () => setFlag('lecoeur_froid'),
                lines:['Pas encore, mademoiselle. Pas encore.'] },
              { text:'« Vous ne savez pas ce qui dort sous le Hazé. »', act: () => { setFlag('lecoeur_averti'); G.rep('mairie', -2); },
                lines:['Oh, mais si. Je sais très bien. Bonne journée.'] },
              { req:{ parole:4 }, text:'Le flatter, et le laisser parler.', act: () => setFlag('preuve_secret'),
                lines:['Vous êtes fine, vous. Disons que j\'ai lu un livre ancien. Un livre rouge, très instructif.', 'Il y a là-dessous une cloche. Celui qui la fait sonner commande aux noyés. Des ouvriers qui ne mangent pas, ne dorment pas, ne réclament rien... Mais je parle trop.', '(Vous tenez une preuve contre Lecœur : ses propres aveux.)'] },
              { req:{ discret:4 }, text:'Faire tomber son gant, et lire la lettre qui dépasse de sa poche pendant qu\'il se baisse.', act: () => setFlag('preuve_secret'),
                lines:['« ...le battant sera prêt pour la Saint-Jean. Une fois la cloche à l\'air, le livre rouge fera le reste : les noyés fileront votre coton jour et nuit. »', 'Il se relève. Vous lui souriez.', '(Vous tenez une preuve contre Lecœur.)'] },
              { req:{ item:'cidre_verite' }, text:'Lui offrir un verre de « cidre du pays ».', act: () => setFlag('preuve_secret'),
                lines:['Il boit, par politesse. Ses yeux brillent. « Une cloche, mademoiselle ! Qui la sonne commande aux morts ! Dix mille bras qui ne coûtent rien ! » Il s\'arrête, effaré de s\'entendre.', '(Vous tenez une preuve contre Lecœur : ses propres aveux.)'] },
            ] } },
        { id:'berger', text:'Interroger Gervais Lerebours, qui a vendu sa ferme à Lecœur (au sud-est, près du Hazé).',
          obj:{ t:'talk', npc:'berger', topic:'Pourquoi avoir vendu à Lecœur ?', lines:[
            'J\'avais des dettes. Et des hommes venaient rôder la nuit autour de ma bergerie. Des chauffeurs. J\'ai compris le message.',
            'Il veut tout le tour du marais, pour le vider. Un jour il m\'a montré un livre rouge, en riant : « Avec ça et votre cloche, père Lerebours, mes filatures tourneront sans ouvriers. »',
            'Hazéline n\'a plus de battant : les moines l\'avaient ôté avant de se noyer. Alors il en fait forger un neuf.',
            '... Petite. Les gendarmes sont passés ce matin, vers la chaumière de ta maîtresse. Cours.' ] },
          done: () => { setFlag('hamel_arretee'); G.npcSet('herboriste', { hidden:true }); G.npcSet('rose', { x:101, y:149 }); G.npcSet('lecoeur', { hidden:true }); } },   // sa plainte déposée, Lecœur est rentré à Flers
        // ---------------------------------------------------- Acte III
        { id:'rose', act:'Acte III — Accusée', text:'Retourner à la chaumière de la Mère Hamel, au bord du marais.',
          obj:{ t:'talk', npc:'rose', topic:'Rose ! Où est ta grand-mère ?', lines:[
            'Les gendarmes l\'ont emmenée à Briouze ! Un monsieur de Flers a porté plainte : sorcellerie, empoisonnement de bétail...',
            'Elle n\'a rien dit. Elle m\'a juste regardée, comme pour dire : « ne fais pas de bêtise ».',
            'Va voir le brigadier. Toi, il t\'écoutera peut-être.' ] } },
        { id:'brigadier', text:'Aller à la gendarmerie de Briouze (à l\'est du marais), voir le brigadier Lecornu.',
          obj:{ t:'talk', npc:'lecornu', topic:'Libérez la Mère Hamel.', lines:[
            'Doucement. J\'ai une plainte en bonne et due forme, signée d\'un homme qui dîne chez le sous-préfet.',
            'Moi, je ne crois pas aux sorcières. Mais je crois aux papiers. Apportez-moi des garants : une lettre du curé, un mot du maire, une pétition des gens du pays. Et je la relâche.',
            'Rien à voir avec votre vieille, mais puisque vous courez le pays : des chauffeurs campent au Bois de Percey et au Mont Pétron, et je n\'ai que quatre hommes. Si le cœur vous en dit, revenez m\'en parler.',
            'Et ne vous avisez pas de rôder par ici la nuit. La cellule donne sur la cour, et mes hommes dorment comme des souches.' ] } },
        { id:'liberer', text:'Faire libérer la Mère Hamel. Par la loi : réunir trois garants.',
          obj:{ t:'multi', parts:[
            { t:'talk', npc:'abbe', topic:'Monsieur l\'abbé, écrivez pour la Mère Hamel.', desc:'une lettre de l\'abbé Vautier (Notre-Dame-du-Rocher)', item:'lettre_abbe',
              reqAny:[{ rep:['paroisse', 4] }, { item:'remede_fievre' }],
              refuse:['Hum. Une sorcière qui ne met jamais les pieds à la messe me demande une lettre pour une autre sorcière ?', 'Venez à la messe le dimanche matin, d\'abord. Kof, kof. Ou alors... la Mère Hamel avait un remède, pour les fièvres de poitrine. Cette toux me tuera.'],
              lines:['Hum. Bon. Elle a soigné ma toux, l\'hiver dernier. Je ne l\'ai dit à personne.', 'Voilà. Une lettre. Et ne me remerciez pas en public.'] },
            { t:'talk', npc:'maire', topic:'Un mot de vous, pour le brigadier ?', desc:'un mot du maire (Athis)', item:'appui_maire',
              reqAny:[{ rep:['mairie', 8] }, { item:'onguent' }],
              refuse:['Je... Lecœur me surveille. Si je signe pour une sorcière, je perds la mairie. Laissez-moi réfléchir.', 'Aïe. Pardon. Ma goutte. Je n\'ai pas la tête à ça.'],
              lines:['Tant pis pour le sous-préfet. Elle a accouché ma femme, la Mère Hamel. Voilà mon mot.'] },
            { t:'sign', npcs:['fermiere','bucheron','pecheur','garde','apiculteur','meunier','marchande'], need:4, desc:'une pétition des gens du pays', item:'petition' },
          ] },
          alts:[
            { t:'interact', at:[119,148], label:'La fenêtre de la cellule, derrière la gendarmerie', text:'par la ruse : la faire évader, de nuit (Discrétion, sort ou onguent)', when:'night', goto:'hamel_rentree',
              lines:['La cour de la gendarmerie. Une lanterne, un gendarme qui somnole sur sa chaise, et la fenêtre grillée de la cellule.'],
              options:[
                { req:{ item:'onguent_veillee' }, text:'S\'enduire d\'onguent de la veillée et prendre la clé au clou.', act: () => { G.soup(8, 'évasion'); G.rep('ordre', -15); setFlag('hamel_evadee'); },
                  lines:['L\'onguent vous rend aussi transparente qu\'un courant d\'air. La clé est au clou. La Mère Hamel se lève sans un mot.'] },
                { req:{ discret:5 }, text:'Crocheter la serrure avec une épingle à cheveux.', act: () => { G.soup(8, 'évasion'); G.rep('ordre', -15); setFlag('hamel_evadee'); },
                  lines:['Clic. Le gendarme ronfle. La Mère Hamel vous regarde faire : « Où as-tu appris ça, toi ? »'] },
                { req:{ spell:'sommeil' }, text:'Trois coups de battoir : le Sommeil du lavoir.', act: () => { G.soup(12, 'évasion'); G.rep('ordre', -15); setFlag('hamel_evadee'); },
                  lines:['Toc. Toc. Toc. Toute la brigade dort, le brigadier le nez dans son registre. Vous prenez la clé à sa ceinture.'] },
                { req:{ sorts:6 }, text:'Parler à la serrure, tout bas, jusqu\'à ce qu\'elle cède.', act: () => { G.soup(12, 'évasion'); G.rep('ordre', -15); setFlag('hamel_evadee'); },
                  lines:['Le fer d\'une prison n\'aime pas plus les prisons que vous. Le pêne tourne tout seul.'] },
              ] },
          ] },
        { id:'papiers', text:'Remettre la lettre, le mot du maire et la pétition au brigadier Lecornu.', next:'hamel_rentree',
          obj:{ t:'talk', npc:'lecornu', topic:'Voici les garants.', cond: () => G.has('lettre_abbe') && G.has('appui_maire') && G.has('petition'), why:'Il faut les trois papiers',
            lines:['Une lettre du curé, un mot du maire... et toutes ces croix. Bon. Bon, bon, bon.', 'Elle est libre. Et dites à votre Monsieur Lecœur qu\'à Briouze, on n\'arrête pas les vieilles femmes sur un mot.'] },
          done: () => { ['lettre_abbe','appui_maire','petition'].forEach(i => G.take(i)); G.rep('ordre', 10); G.rep('gens', 5); setFlag('hamel_liberee'); } },
        // (ancienne issue « service au brigadier » : on n'y arrive plus, les chauffeurs sont une quête à part ;
        //  l'étape reste pour les parties sauvegardées à cet endroit)
        { id:'service_rendu', text:'Dire au brigadier Lecornu que le Bois de Percey est nettoyé.',
          obj:{ t:'talk', npc:'lecornu', topic:'Il n\'y a plus de chauffeurs au Bois de Percey.',
            lines:['Je ne vous ai pas vue faire, et je ne veux pas savoir comment.', 'Des brigands payés par un monsieur qui porte plainte contre une vieille femme... J\'ai comme un doute, tout à coup. Elle est libre.'] },
          done: () => { G.rep('ordre', 15); G.rep('gens', 5); setFlag('hamel_liberee'); } },
        { id:'hamel_rentree', get text() { return flag('hamel_evadee') ? 'Retrouver la Mère Hamel, cachée au moulin de son fils Augustin (au nord-est du marais).' : 'Retrouver la Mère Hamel, rentrée chez elle.'; },
          enter: () => {
              G.npcSet('rose', { x:125, y:131 }); setFlag('hamel_arretee', false);
              // évadée, elle ne peut pas rentrer chez elle au grand jour : elle se cache au moulin
              if (flag('hamel_evadee')) moveNpc('herboriste', 123, 132); else G.npcSet('herboriste', { hidden:false });
              // les garants réunis à moitié ne servent plus à rien
              ['lettre_abbe','appui_maire','petition'].forEach(i => G.take(i, G.count(i)));
          },
          obj:{ t:'talk', npc:'herboriste', get topic() { return flag('hamel_evadee') ? 'Vous voilà à l\'abri.' : 'Vous êtes rentrée !'; }, get lines() { return [
            flag('hamel_evadee') ? 'À l\'abri, oui. Cachée chez mon fils comme une voleuse de poules. Tant que la plainte de Lecœur tient, je ne peux pas rentrer chez moi. Mais dehors, grâce à toi.' : 'Rentrée, oui. Grâce à toi.',
            'En prison, j\'ai eu le temps de réfléchir. Lecœur ne me voulait pas au cachot par méchanceté : il me voulait loin du marais. Je suis la seule à savoir rendormir Hazéline.',
            'Sans battant, Hazéline ne peut que tinter, comme à la Toussaint. Avec un battant, elle sonnerait pour de bon, et tous les noyés du canton se lèveraient. Il en fait forger un neuf, en fer d\'Halouze. Trouve ce battant, et brise-le.',
            'Il te faut un sort de plus. Approche. Celui-là, je ne l\'ai jamais écrit : le Chat de la veillée.' ]; } },
          done: () => { G.learnSpell('chat'); G.gainXp(80); } },
        // ---------------------------------------------------- Acte IV
        { id:'colporteur', act:'Acte IV — Le battant', text:'Demander à Jacquot le colporteur (Sainte-Opportune) où campent les hommes de Lecœur.',
          obj:{ t:'talk', npc:'colporteur', topic:'Où campent les hommes de Lecœur ?', get lines() { return [
            'Chut ! Pas si fort. Les hommes du filateur, c\'est des chauffeurs : ils brûlent les pieds des fermiers qui ne veulent pas vendre.',
            'Leur chef, c\'est le Grand Nicolas. Ils ont un repaire dans les bois de Ménil-Hubert, tout au nord, au-dessus de l\'Orne.',
            flag('lecoeur_averti') ? 'Ils gardent un truc lourd sous une bâche. Une cloche, ou un morceau de cloche. Et depuis que le filateur t\'a croisée à Athis, il a fait doubler la garde : ils sont six, et pas commodes.'
                                   : 'Ils gardent un truc lourd sous une bâche. Une cloche, ou un morceau de cloche. À toi de voir comment tu t\'y prends : ils sont quatre, et pas commodes.' ]; } } },
        { id:'repaire', text:'Reprendre le battant sous la bâche, au repaire des bois de Ménil-Hubert. Se battre, endormir les gardes, parlementer avec le Grand Nicolas, ou se glisser là sans être vue : à vous de voir.',
          obj:{ t:'interact', at:'camp:repaire', label:'Soulever la bâche', item:'battant', guarded:true,
                // Lecœur, averti que l'apprentie en sait long, a fait doubler la garde
                get spawn() { return { type:'nicolas', count:1, extra:{ type:'chauffeur', count: flag('lecoeur_averti') ? 5 : 3 } }; },
                lines:['Sous la bâche : un battant de cloche tout neuf, en fer d\'Halouze, noir et froid comme un noyé.', 'Et dessous, un papier plié : un reçu, signé Lecœur. « Cent francs, pour effrayer les fermiers du Hazé. »', '(Vous tenez une preuve contre Lecœur : le contrat.)'],
                act: () => { G.give('contrat'); setFlag('preuve_contrat'); } } },
        { id:'forge', text:'Porter le battant à Mathurin Bisson, le maréchal de Ségrie-Fontaine, pour qu\'il le brise.',
          obj:{ t:'give', npc:'forgeron', item:'battant', qty:1, topic:'Mathurin, brisez ce battant.', lines:[
            'Ce battant... c\'est moi qui l\'ai forgé ! Pour un monsieur de Flers, qui payait en or. Je n\'ai pas demandé pour quelle cloche. J\'aurais dû.', 'Reculez.', 'CLANG !', 'Voilà. Deux morceaux, et plus jamais une cloche. Et si on me demande qui l\'a commandé, je le dirai, devant qui vous voudrez.', '(Vous tenez une preuve contre Lecœur : le témoignage du maréchal.)' ] },
          done: () => { G.rep('gens', 10); G.give('fer', 2); G.gainXp(90); setFlag('preuve_forgeron'); } },
        // ---------------------------------------------------- Acte V
        { id:'prevenir', act:'Acte V — La nuit de la Saint-Jean', text:'Prévenir la Mère Hamel.',
          obj:{ t:'talk', npc:'herboriste', topic:'Le battant est brisé.', lines:[
            'Bien. Mais un homme comme lui ne renonce pas. La nuit de la Saint-Jean, le fluide est si fort qu\'un marteau de carrier et son livre rouge suffiront peut-être.',
            'Pour rendormir Hazéline pour de bon, il faut la Ronde du Hazé : des sorcières qui se tiennent la main autour de l\'eau. Toi, moi, et deux autres au moins.',
            'La Grande Fauchon, à la Croix des Quatre-Chemins. Elle ne m\'aime pas. Et la veuve Bazire, au Blanc-Rocher, près de Bréel. Va les chercher.',
            'Et Lecœur veut faire voter l\'assèchement du marais au conseil d\'Athis. Si tu as de quoi le confondre devant les notables, c\'est le moment.' ] } },
        { id:'ronde', text:'Rallier deux sorcières pour la Ronde du Hazé.', obj:{ t:'multi', parts:[
            { t:'talk', npc:'fauchon', topic:'La Ronde du Hazé a besoin de toi.', desc:'la Grande Fauchon (Croix des Quatre-Chemins)',
              // qui l'a menacée du bâton devra y mettre le prix
              get reqAny() { return flag('fauchon_ennemie')
                  ? [{ parole:7 }, { sorts:7 }, { baton:7 }, { discret:7 }, { item:'onguent', qty:3 }, { item:'miel', qty:5 }, { item:'calva', qty:3 }]
                  : [{ flag:'fauchon_alliee', flagText:'être son alliée' }, { parole:6 }, { sorts:6 }, { baton:6 }, { discret:6 }, { item:'onguent', qty:2 }, { item:'miel', qty:3 }, { item:'calva', qty:2 }]; },
              get refuse() { return flag('fauchon_ennemie')
                  ? ['Toi ! Tu lèves ton bâton sur moi, et tu reviens me demander ma main pour la Ronde ?', 'Il faudra y mettre le prix, petite. Le double de ce que j\'aurais demandé à une fille polie.']
                  : ['La Ronde ? Pour la Hamel ? Qu\'est-ce que j\'y gagne, moi ?', 'Reviens quand tu seras quelqu\'un : une langue, un regard, une poigne, une ombre. Ou alors avec de quoi boire, ou de quoi graisser mes vieux genoux.']; },
              get lines() { return [flag('fauchon_ennemie') ? 'Bon. Tu as payé, je ne t\'en veux plus. Presque plus. Lecœur veut réveiller les noyés ? Il y a des miens, dans le lot. Ma sœur.' : 'Lecœur veut réveiller les noyés ? Il y a des miens, dans le lot. Ma sœur.', 'J\'y serai. Pas pour la Hamel : pour ma sœur.']; } },
            { t:'talk', npc:'bazire', topic:'Viendrez-vous à la Ronde, la nuit de la Saint-Jean ?', desc:'la veuve Bazire (Blanc-Rocher, près de Bréel)',
              lines:['Hé, hé ! La Ronde ! Ça fait trente ans. Je ressortirai mon balai, s\'il tient encore.'] },
          ] } },
        { id:'conseil', text:'Le conseil municipal se réunit à la mairie d\'Athis. Y aller.', enter: () => G.npcSet('lecoeur', { hidden:false }),
          note: () => `Preuves contre Lecœur : ${preuves()} (${Object.keys(PREUVES).filter(flag).map(k => PREUVES[k]).join(', ') || 'aucune'}). Il en faut 3, ou 2 avec Parole 5 ou l'estime des Notables.`,
          obj:{ t:'choice', npc:'maire', topic:'Je viens au conseil.', lines:[
            'Lecœur est là. Il veut qu\'on vote l\'assèchement du marais, et qu\'on le fasse maire à ma place.',
            'Si quelqu\'un apportait des preuves de ce qu\'il trame... mais qui croirait une sorcière sur parole ?' ],
            options:[
              { text:'Poser les preuves sur la table et témoigner.', cond: () => preuves() >= 3 || (preuves() >= 2 && (G.paroleScore() >= 5 || S().rep.mairie >= 10)),
                why:'3 preuves, ou 2 avec Parole 5 ou Notables 10',
                act: () => { setFlag('lecoeur_demasque'); G.rep('mairie', 15); G.soup(-10, 'témoignage'); },
                lines:['Vous racontez : les chauffeurs payés, le battant forgé, le livre rouge. Les conseillers se taisent. Puis le vieux Lebaron dit : « Moi, je l\'ai vu, son Grand Nicolas, chez mon voisin. »',
                       'L\'assèchement n\'est pas voté. Lecœur sort sans un mot. Maître Jouenne vous serre la main, devant tout le monde.'] },
              { text:'Se taire, et laisser la politique aux notables.', act: () => G.rep('mairie', -3),
                lines:['L\'assèchement est voté à une voix près. Lecœur sourit.'] },
            ] },
          done: () => { G.npcSet('lecoeur', { hidden:true });
                        const ok = flag('lecoeur_demasque');
                        // la plainte d'un homme désavoué ne vaut plus rien : l'évadée peut rentrer chez elle
                        if (ok && flag('hamel_evadee')) { G.npcSet('herboriste', { hidden:false, x:100, y:148 }); G.notify('La plainte de Lecœur est retirée : la Mère Hamel peut rentrer chez elle.', 6, '#C8E0A0'); }
                        const fosse = ok ? 'Voici le soir du 23 juin : la veille de la Saint-Jean. Désavoué par le conseil, Lecœur n\'a pas renoncé : sur les terres Lerebours, qui sont à lui, ses terrassiers ont ouvert un fossé, de nuit. L\'eau baisse.'
                                         : 'Voici le soir du 23 juin : la veille de la Saint-Jean. L\'assèchement voté, les terrassiers de Lecœur ont ouvert leur fossé au grand jour, et il est large. L\'eau baisse vite.';
                        if (G.skipToDate(5, 23, 19)) G.say(null, ['Les semaines passent. Les foins sont rentrés, les jours n\'en finissent plus.', fosse]);
                        else G.say(null, [fosse.replace('Voici le soir du 23 juin : la veille de la Saint-Jean. ', 'La Saint-Jean est passée, mais le fluide est encore fort, ces nuits-ci. ')]); } },
        { id:'marais', text:'Rejoindre le marais du Grand Hazé, la nuit venue.', enter: () => G.npcSet('lecoeur', { hidden:true }),
          obj:{ t:'reach', at:'lm:haze', r:4, when:'night' },
          done: () => { G.notify('L\'eau a baissé. Les roseaux frémissent... Les noyés se lèvent !', 6, '#E8A0A0');
                        if (doneQ('t_messe')) G.notify('Les douze moines, eux, restent couchés : ils ont eu leur messe.', 7, '#C8C0E8');
                        if (!flag('lecoeur_demasque')) G.notify('Le grand fossé a mis à nu tout un pan du marais : ils sont plus nombreux.', 7, '#E8A0A0'); } },
        { id:'noyes', text:'Tenir le marais contre les noyés. Le Sel du seuil les brûle, le sel bénit aussi ; et les morts ont peur du feu.',
          obj:{ t:'defeat', enemy:'noye', get n() { return noyesN(); }, get spawn() { return { at:'lm:haze', type:'noye', count: noyesN(), now:true }; } },
          alts:[ { t:'interact', at:[104,148], label:'Allumer un feu de la Saint-Jean sur la berge (3 bois)', text:'allumer un grand feu sur la berge (3 bois)', req:{ item:'bois', qty:3 }, goto:'lecoeur',
                   lines:['Le bois prend d\'un coup. Les flammes montent plus haut que les roseaux.', 'Les noyés reculent, la main devant les yeux, et se laissent glisser dans l\'eau noire.'],
                   act: () => { G.enemies.forEach(e => { if (e.type === 'noye') e.dead = true; }); } } ] },
        { id:'lecoeur', text:'Arrêter Lecœur, aux ruines de la chapelle de Saint-Hazé.',
          enter: () => G.npcSet('lecoeur', { hidden:false, x: GEO.landmarks.chapelle.x + 1, y: GEO.landmarks.chapelle.y + 1 }),
          obj:{ t:'choice', npc:'lecoeur', topic:'Lecœur ! Lâchez ce marteau.', get lines() { return [
            'Trop tard, mademoiselle ! La cloche est à l\'air. Un coup, un seul, et tous les noyés du canton m\'obéiront !',
            flag('lecoeur_froid') ? '« Pas tout entier », disiez-vous, sur la place d\'Athis ? Regardez : il est à moi tout entier, maintenant. Et les voix... elles me promettent tout.'
            : flag('lecoeur_averti') ? 'Vous m\'aviez prévenu, n\'est-ce pas ? « Ce qui dort sous le Hazé. » Eh bien, il ne dort plus. Et les voix... elles me promettent tout.'
            : 'Les voix... elles me parlent déjà. Elles me promettent tout.' ]; },
            options:[
              { text:'Lui arracher le marteau et le livre, de force.', goto:'possede',
                lines:['Lecœur rugit. Ses yeux deviennent noirs comme l\'eau du marais.'] },
              { req:{ parole:6 }, text:'« Écoutez-les bien, ces voix. Ce sont des noyés. Ils n\'obéissent pas : ils ont faim. »', goto:'ronde_finale',
                act: () => { G.give('dragon_rouge'); setFlag('lecoeur_sauve'); },
                lines:['Lecœur écoute. Son visage se défait. Le marteau tombe dans la vase, et le livre rouge à vos pieds.', 'Il s\'enfuit vers Flers, sans se retourner.'] },
              { req:{ flag:'lecoeur_demasque', flagText:'l\'avoir démasqué au conseil' }, text:'« Vous n\'êtes plus rien, Lecœur. Le conseil vous a désavoué. Pour qui sonneriez-vous ? »', goto:'ronde_finale',
                act: () => { G.give('dragon_rouge'); setFlag('lecoeur_sauve'); },
                lines:['« Rien... » Il regarde le marteau dans sa main comme s\'il le voyait pour la première fois. Il le lâche.', 'Le Dragon Rouge glisse à vos pieds.'] },
              { req:{ sorts:7 }, text:'Retourner les voix contre lui : qu\'il entende ce qu\'elles disent vraiment.', goto:'ronde_finale',
                act: () => { G.give('dragon_rouge'); setFlag('lecoeur_sauve'); },
                lines:['Vous tendez la main. Les voix changent de ton. Lecœur blêmit : elles ne promettent plus, elles réclament.', 'Il jette le livre comme s\'il brûlait, et court.'] },
              { req:{ discret:6 }, text:'Passer derrière lui, dans l\'ombre du mur, et lui prendre le livre des mains.', goto:'ronde_finale',
                act: () => { G.give('dragon_rouge'); setFlag('lecoeur_sauve'); },
                lines:['Il parle aux voix, les yeux au ciel. Il ne sent même pas le livre lui quitter les doigts.', 'Sans le livre, les voix se taisent. Lecœur reste seul, un marteau à la main, devant une cloche muette. Il s\'en va.'] },
              { req:{ item:'eau_mille' }, text:'Lui jeter une fiole d\'eau de millepertuis au visage.', goto:'ronde_finale',
                act: () => { G.give('dragon_rouge'); setFlag('lecoeur_sauve'); },
                lines:['L\'herbe de la Saint-Jean, la nuit de la Saint-Jean. Les voix hurlent et le quittent d\'un coup.', 'Lecœur tombe à genoux, hébété. Le livre rouge est dans la boue.'] },
            ] },
          done: () => G.npcSet('lecoeur', { hidden:true }) },
        { id:'possede', text:'Vaincre Lecœur possédé.',
          obj:{ t:'defeat', enemy:'lecoeur', n:1, spawn:{ at:'lm:chapelle', type:'lecoeur', count:1, now:true } },
          done: () => G.give('dragon_rouge') },
        { id:'ronde_finale', text:'Rejoindre la Mère Hamel et les sorcières au bord du marais, pour la Ronde du Hazé.',
          enter: () => { G.npcSet('herboriste', { hidden:false, x: GEO.landmarks.haze.x - 2, y: GEO.landmarks.haze.y - 3 }); moveNpc('rose', GEO.landmarks.haze.x - 4, GEO.landmarks.haze.y - 3); },
          obj:{ t:'talk', npc:'herboriste', topic:'Commençons la Ronde.', lines:[
            'Donne-moi la main. Fauchon, l\'autre. Bazire, au bout.',
            'Et toi, Rose, ne reste pas derrière ce saule. Tu as le don, que tu le veuilles ou non. Viens fermer la ronde.',
            'Tournez. Tournez. Ne lâchez pas.',
            'L\'eau revient. Les roseaux se relèvent. Hazéline s\'enfonce dans la vase, doucement, comme on se couche.',
            'Et ce livre rouge... jette-le dans le feu de la Saint-Jean. Il y en a un qui s\'allume, là-bas, sur la butte.',
            'Tu n\'es plus mon apprentie, ma fille. Tu es la sorcière du Val de Rouvre.' ] },
          done: () => { G.take('dragon_rouge'); G.take('contrat'); setFlag('fin'); setFlag('rose_ronde');
                        G.npcSet('herboriste', { x:100, y:148 }); G.npcSet('rose', { x:125, y:131 }); } },   // la nuit finie, chacune rentre chez soi
    ],
    reward: { xp:300, sous:60, rep:{ cercle:20, gens:15 }, equip:['fourolle_bocal'], spells:['fourolles'] },
    onDone: () => G.showEnding && G.showEnding(),
};

// ================================================================== QUÊTES MAJEURES
Q.balai = {
    title: 'Le balai de genêt', kind: 'major',
    start: { npc:'bazire', topic:'On dit que vous avez volé, dans le temps...', cond: () => reached('main', 'pages_rendues'),
             lines:['Volé ? Hé, hé ! Au-dessus des gorges de la Rouvre, par les nuits claires.', 'Tu veux un balai ? Il te faudra du genêt, un manche de frêne coupé un vendredi, un crin de la jument blanche, une plume de fresaie et du gui.', 'Et après, l\'onguent volant. Mais ça, on en reparlera quand tu auras tout.'] },
    stages: [
        { id:'genet', text:'Cueillir 3 brins de genêt sur les landes : il en pousse au pied de la Roche d\'Oëtre et autour du Blanc-Rocher.', obj:{ t:'have', item:'genet', qty:3 } },
        { id:'manche', text:'Faire couper un manche de frêne à Henri le fendeur (La Carneille), un vendredi.',
          obj:{ t:'talk', npc:'bucheron', topic:'Henri, coupez-moi un frêne pour un manche.', cond: () => G.weekday() === 'vendredi', why:'seulement un vendredi',
                refuse:['Un frêne pour un balai ? Le vendredi. Pas un autre jour. Ça porterait malheur.'],
                item:'manche_frene', lines:['... Un frêne. D\'un seul coup.', 'Tchac.', 'Voilà. Ne me dites pas pour quoi faire.'] } },
        { id:'jument', text:'Guetter la jument blanche au gué de la Rouvre, sous Bréel, la nuit.',
          obj:{ t:'interact', at:'gue', label:'Attendre la jument blanche', when:'night', item:'crin_blanc',
                lines:['Une jument blanche sort de la brume, traverse le gué sans faire de bruit... et s\'arrête près de vous.', 'Elle se laisse prendre un crin, puis disparaît.'] } },
        { id:'plume_gui', text:'Trouver une plume de fresaie et du gui de pommier.', obj:{ t:'multi', parts:[ { t:'have', item:'plume', qty:1, desc:'une plume de fresaie (la Mère Hamel en vend)' }, { t:'have', item:'gui', qty:1, desc:'du gui de pommier (dans les vergers : il a des baies pâles, là où les pommes sont rouges ; l\'Œil de la mare le fait briller)' } ] } },
        { id:'bazire', text:'Retourner chez la veuve Bazire, au Blanc-Rocher.',
          obj:{ t:'talk', npc:'bazire', topic:'J\'ai tout réuni.', lines:['Tout ? Montre... Hé, hé. Bon.', 'L\'onguent volant : genêt, gui, plume, à feu doux dans un chaudron de cuivre. Il y faut la main sûre (Herbes & Potions 7).', 'Si tu n\'as pas la main, apporte-moi les herbes et de quoi payer mon bois : je te le brasserai. Je ne suis pas un monstre.', 'Puis, une nuit, du haut de la Roche d\'Oëtre : tu t\'enduis, tu enfourches, et tu sautes. N\'aie pas peur.'] },
          done: () => G.learnRecipe('onguent_vol') },
        { id:'onguent', text:'Obtenir l\'onguent volant : le brasser soi-même (Herbes & Potions 7, chaudron de cuivre)...', obj:{ t:'brew', item:'onguent_vol' },
          alts:[ { t:'talk', npc:'bazire', topic:'Brassez-le pour moi, veuve Bazire.', text:'le faire brasser par la veuve Bazire : lui porter genêt, gui et plume (30 sous, ou Parole 5)', reqAny:[{ parole:5 }, { sous:30 }], item:'onguent_vol',
                   cond: () => G.has('genet') && G.has('gui') && G.has('plume'), why:'il lui faut 1 genêt, 1 gui et 1 plume de fresaie',
                   act: () => ['genet', 'gui', 'plume'].forEach(i => G.take(i)),
                   get refuse() { return G.has('genet') && G.has('gui') && G.has('plume') ? ['Hé ! Mon bois n\'est pas gratuit, et mes vieux os non plus. Trente sous. Ou alors fais-moi rire.']
                                                                                         : ['Et avec quoi veux-tu que je le brasse, ton onguent ? Avec de l\'eau de vaisselle ?', 'Apporte-moi un brin de genêt, du gui et une plume de fresaie. Et trente sous pour mon bois, ou de quoi me faire rire.']; },
                   lines:['Donne. Genêt, gui, plume... Et on touille dans le sens de la lune.', 'Voilà. Ne t\'en mets pas dans les yeux.'] } ] },
        { id:'envol', text:'S\'envoler du haut de la Roche d\'Oëtre, la nuit.',
          obj:{ t:'interact', at:'lm:roche', label:'S\'enduire et sauter dans le vide', when:'night', need:'onguent_vol',
                lines:['Vous vous enduisez les mains et le manche. Le genêt frémit. Vous sautez...', 'Et vous ne tombez pas.', 'Les gorges de la Rouvre, la lune, l\'Orne qui brille au loin. Vous volez !'] },
          done: () => { G.take('manche_frene'); G.take('crin_blanc'); S().balai = true; G.notify('Touche V : enfourcher le balai (le vol consomme du fluide).', 8, '#FFD27A'); } },
    ],
    reward: { xp:220, rep:{ cercle:10 } },
};

Q.varou = {
    title: 'Le varou de Ronfeugerai', kind: 'major',
    start: { npc:'garde', topic:'Vous avez l\'air bouleversée, Sylvie.',
             lines:['Encore deux brebis, cette nuit. Égorgées. Des traces de loup, mais grandes comme des mains d\'homme.', 'Les gens disent : un varou. Un homme qui court sous une peau de loup. Vous pourriez guetter la bergerie, une nuit ?'] },
    stages: [
        { id:'guet', text:'Guetter la bergerie de Ronfeugerai, la nuit.', obj:{ t:'reach', at:[47,66], r:3, when:'night' },
          done: () => G.notify('Quelque chose bouge derrière la bergerie...', 5, '#E8A0A0') },
        { id:'bete', text:'La bête est là, derrière la bergerie. Approchez (la nuit).',
          obj:{ t:'interact', at:[47,66], label:'La bête', when:'night',
                lines:['Une forme sort du bois, sur deux pattes, puis sur quatre. Trop grande pour un loup. Elle ne vous a pas encore vue.'],
                options:[
                  { text:'Lui barrer la route, bâton levé.', goto:'combat', lines:['La bête se retourne. Elle a des yeux d\'homme.'] },
                  { req:{ discret:4 }, text:'La suivre sans bruit jusqu\'à sa tanière.', goto:'firmin', act: () => G.npcSet('firmin', { hidden:false }),
                    lines:['Elle trotte vers le sud-est, par les chemins creux. Vous aussi, trente pas derrière.', 'À la ferme Lerebours, la bête se glisse dans la grange. Un valet en sort, une peau roulée sous le bras.'] },
                  { req:{ sorts:4 }, text:'Lui jeter le mauvais œil, et suivre sa fuite.', goto:'firmin', act: () => G.npcSet('firmin', { hidden:false }),
                    lines:['La bête gémit comme un homme, tourne sur elle-même, et détale vers le sud-est. Elle laisse des traces de pieds nus.', 'Elles mènent à la ferme Lerebours.'] },
                  { req:{ parole:6 }, text:'« Je sais que tu es un homme. Dis-moi ton nom. »', goto:'firmin', act: () => G.npcSet('firmin', { hidden:false }),
                    lines:['La bête s\'arrête net. Un long silence. Puis une voix rauque : « ...Firmin. Ferme Lerebours. » Et elle s\'enfuit.'] },
                  { req:{ item:'sel_benit' }, text:'Tracer une ligne de sel bénit devant la bergerie.', goto:'firmin', act: () => G.npcSet('firmin', { hidden:false }),
                    lines:['La bête pose une patte sur le sel, hurle, et s\'enfuit vers le sud-est en boitant.', 'Les traces mènent à la ferme Lerebours.'] },
                ] } },
        { id:'combat', text:'Affronter la bête !', obj:{ t:'defeat', enemy:'firmin', n:1, spawn:{ at:[47,66], type:'firmin', count:1, now:true } },
          done: () => { G.npcSet('firmin', { hidden:false }); G.notify('La bête s\'enfuit vers le sud-est, vers la ferme Lerebours...', 5); } },
        { id:'firmin', text:'Aller à la Ferme Lerebours (au sud-est, près du Hazé).',
          obj:{ t:'choice', npc:'firmin', topic:'C\'était toi, Firmin.', lines:[
            'J\'ai rien fait ! C\'est la peau ! Le nouveau maître, le monsieur de Flers, il m\'a dit : « mets-la la nuit, et fais peur aux fermiers qui ne veulent pas vendre »...',
            'Mais quand je la mets, je deviens... et après je me souviens plus. Et je peux plus m\'empêcher de la remettre. Aidez-moi, m\'dame.' ],
            options:[
              { req:{ item:'eau_mille' }, text:'Lui faire boire l\'eau de millepertuis et brûler la peau.',
                act: () => { setFlag('firmin_gueri'); setFlag('preuve_firmin'); G.rep('gens', 8); G.rep('cercle', 5); G.npcSet('firmin', { hidden:true }); },
                lines:['Il boit. Vous jetez la peau dans le feu : elle hurle comme une bête, puis se tait.', 'Firmin pleure. Il ira travailler au moulin. Et il dira, à qui voudra l\'entendre, qui lui a donné la peau.', '(Vous tenez une preuve contre Lecœur : le témoignage de Firmin.)'] },
              { req:{ sorts:5 }, text:'Dénouer le charme de la peau, nœud après nœud.',
                act: () => { setFlag('firmin_gueri'); setFlag('preuve_firmin'); G.rep('gens', 8); G.rep('cercle', 5); G.npcSet('firmin', { hidden:true }); },
                lines:['Neuf nœuds de crin dans la doublure. Vous les défaites un par un. Au dernier, la peau n\'est plus qu\'une peau.', 'Firmin dira, à qui voudra l\'entendre, qui la lui a donnée.', '(Vous tenez une preuve contre Lecœur : le témoignage de Firmin.)'] },
              { req:{ parole:5 }, text:'« Cette peau ne te tient que parce que tu la crois plus forte que toi. Brûle-la toi-même. »',
                act: () => { setFlag('firmin_gueri'); setFlag('preuve_firmin'); G.rep('gens', 8); G.npcSet('firmin', { hidden:true }); },
                lines:['Il tremble. Il la porte au feu, à bout de bras. Elle hurle. Il ne la lâche pas des yeux jusqu\'au bout.', 'Firmin dira, à qui voudra l\'entendre, qui la lui a donnée.', '(Vous tenez une preuve contre Lecœur : le témoignage de Firmin.)'] },
              { text:'Le livrer au brigadier Lecornu.', act: () => { setFlag('firmin_denonce'); setFlag('preuve_firmin'); G.rep('ordre', 15); G.rep('cercle', -10); G.npcSet('firmin', { hidden:true }); },
                lines:['Les gendarmes l\'emmènent. Il ne se débat pas. Au moins, devant le juge, il dira qui lui a donné la peau.', '(Vous tenez une preuve contre Lecœur : le témoignage de Firmin.)'] },
              { text:'Le laisser fuir, avec sa peau.', act: () => { setFlag('firmin_fui'); G.npcSet('firmin', { hidden:true }); },
                lines:['Il s\'enfuit vers les bois. On reparlera du varou, les nuits de pleine lune.'] },
            ] } },
        { id:'compte', text:'Rendre compte à Sylvie la bergère, à Ronfeugerai.',
          obj:{ t:'talk', npc:'garde', get topic() { return flag('firmin_fui') ? 'C\'était Firmin, le valet des Lerebours. Il a pris la fuite.' : 'Le varou ne reviendra plus.'; },
                get lines() { return flag('firmin_fui') ? ['Firmin ? Et vous l\'avez laissé filer, avec sa peau ?', 'Enfin. Il sait qu\'on le sait : il n\'osera plus rôder par ici. Tenez, de la laine. C\'est tout ce que j\'ai.']
                                    : flag('firmin_denonce') ? ['Firmin ? Aux gendarmes... Le pauvre garçon. Mais mes brebis dormiront.', 'Tenez. C\'est pour vous.']
                                    : ['Firmin ? Le pauvre garçon... Et vous l\'avez tiré de là ?', 'Tenez. C\'est pour vous.']; } },
          done: () => { if (flag('firmin_gueri') || flag('firmin_denonce')) { G.give('mante_noire'); G.notify('Sylvie a tissé pour vous la laine de sa brebis noire.', 4); } else G.give('laine', 3); } },
    ],
    reward: { xp:150, sous:15, rep:{ gens:8 } },
};

Q.fauchon = {
    title: 'La rivale de la Croix', kind: 'major',
    start: { npc:'fermiere', topic:'Votre beurre ne prend toujours pas ?',
             lines:['Toujours pas ! Depuis trois semaines. Quelqu\'un traîne un drap dans la rosée de mon pré, avant le chant du coq, pour me voler mon beurre. J\'en suis sûre.', 'Vous pourriez guetter, à l\'aube ?'] },
    stages: [
        { id:'guet', text:'Se lever avant le coq et guetter le pré de Margot, à Taillebois (à l\'aube, entre 5 h et 7 h).', obj:{ t:'reach', at:[82,50], r:3, when:'dawn' } },
        { id:'rosee', text:'Examiner la rosée du pré.', obj:{ t:'interact', at:[82,50], label:'Examiner la rosée', when:'dawn', item:'drap',
              lines:['Une silhouette s\'enfuit vers le sud-ouest, un drap trempé sur l\'épaule. Elle en laisse tomber un coin.', 'Le drap sent le soufre et l\'aubépine. On vous a parlé d\'une autre sorcière, à la Croix des Quatre-Chemins : la Grande Fauchon.'] } },
        { id:'confront', text:'Confronter la Grande Fauchon, à la Croix des Quatre-Chemins.',
          obj:{ t:'choice', npc:'fauchon', topic:'Rends son beurre à Margot.', lines:['La rosée est à qui se lève avant le coq, petite.', 'Et toi, qu\'est-ce que tu vas faire ? Me jeter le mauvais œil ?'],
            options:[
              { req:{ parole:4 }, text:'« Les sorcières du pays ont mieux à faire que de se battre entre elles. »', goto:'margot',
                act: () => { setFlag('fauchon_alliee'); G.learnSpell('sommeil'); G.rep('cercle', 8); },
                lines:['... La Hamel t\'a bien appris à parler. Bon. Je laisse le pré de la Margot.', 'Et puisque tu es si sage, tiens : le Sommeil du lavoir. Trois coups de battoir, et les hommes dorment.'] },
              { req:{ sorts:5 }, text:'« Le mauvais œil ? Si tu veux. » (duel de regards)', goto:'margot',
                act: () => { setFlag('fauchon_alliee'); G.learnSpell('sommeil'); G.rep('cercle', 8); },
                lines:['Une minute. Deux. Une goutte de sueur coule sur le nez de la Fauchon. Elle détourne la tête et crache par terre.', 'Bon. Tu vaux quelque chose. Je laisse le pré. Et tiens : le Sommeil du lavoir. Entre sorcières, on se paie en sorts.'] },
              { req:{ potions:4 }, text:'« Tes mains tremblent. Rhumatismes. Je connais un onguent ; contre le pré de Margot. »', goto:'margot',
                act: () => { setFlag('fauchon_alliee'); G.learnSpell('sommeil'); G.rep('cercle', 5); },
                lines:['... Reine-des-prés et saindoux ? Je n\'y aurais pas pensé. Marché conclu.', 'Et je ne dois rien à personne : tiens, le Sommeil du lavoir.'] },
              { req:{ item:'miel', qty:3 }, text:'Lui offrir trois pots de miel.', goto:'margot',
                act: () => { setFlag('fauchon_alliee'); G.learnSpell('sommeil'); },
                lines:['Du miel ! Ça, c\'est parler. Marché conclu.', 'Je t\'apprends un sort, en prime : le Sommeil du lavoir.'] },
              { text:'La menacer du bâton.', act: () => { setFlag('fauchon_ennemie'); G.rep('cercle', -10); },
                lines:['Tu crois me faire peur ? Mes chiens, à moi !'] },
            ] } },
        { id:'chiens', text:'Repousser les chiens noirs de la Fauchon.', obj:{ t:'defeat', enemy:'chien_fauchon', n:3, spawn:{ at:'npc:fauchon', type:'chien_fauchon', count:3, now:true } },
          done: () => G.notify('La Fauchon crache par terre et rentre chez elle. Elle ne touchera plus au pré de Margot.', 5) },
        { id:'margot', text:'Rassurer Margot, à Taillebois.', obj:{ t:'talk', npc:'fermiere', topic:'Votre beurre va reprendre.', lines:['C\'était la Fauchon ? J\'en étais sûre !', 'Tenez, des galettes. Et revenez quand vous voulez.'] },
          done: () => G.give('galette', 3) },
    ],
    reward: { xp:140, sous:15, rep:{ gens:8 } },
};

Q.chauffeurs = {
    title: 'Les chauffeurs du Houlme', kind: 'major',
    start: { npc:'lecornu', topic:'Ces chauffeurs, vous en êtes où ?', cond: () => reached('main', 'liberer'),
             lines:['Nulle part. Ils tiennent les routes, et ils ont leurs feux au Bois de Percey et au Mont Pétron. Quatre hommes pour tout le canton, et eux, ils sont vingt.', 'Si vous pouviez... je ne sais pas ce que vous faites, et je ne veux pas le savoir. Mais dispersez-les.'] },
    stages: [
        { id:'routes', text:'Chasser 5 chauffeurs des routes et des bois (bâton, sorts, poudre... ou [Espace] pour parlementer).', obj:{ t:'defeat', enemy:'chauffeur', n:5 } },
        { id:'camps', text:'Disperser les campements du Bois de Percey et du Mont Pétron : renverser leur marmite (impossible tant qu\'un garde vous a à l\'œil).', obj:{ t:'multi', parts:[
            { t:'interact', at:'camp:percey', label:'Renverser la marmite', desc:'le Bois de Percey (au sud-ouest)', guarded:true, spawn:{ type:'chauffeur', count:3 },
              lines:['La marmite roule dans le feu. Plus de soupe, plus de feu, plus de camp : ils iront chauffer ailleurs.'] },
            { t:'interact', at:'camp:petron', label:'Renverser la marmite', desc:'le Mont Pétron (à l\'est)', guarded:true, spawn:{ type:'chauffeur', count:3 },
              lines:['La marmite roule dans le feu. Plus de soupe, plus de feu, plus de camp : ils iront chauffer ailleurs.'] },
          ] } },
        { id:'compte', text:'Rendre compte au brigadier Lecornu, à Briouze.', obj:{ t:'talk', npc:'lecornu', topic:'Les campements sont dispersés.', lines:['Je... je ne vous ai pas vue faire. Je ne veux pas savoir.', 'Mais merci. Prenez ça : la prime de la sous-préfecture. Et ce bâton, qu\'on a pris à un chauffeur.'] } },
    ],
    reward: { xp:180, sous:40, rep:{ ordre:20, mairie:10, gens:5 }, equip:['frene_ferre'] },
};

Q.familier = {
    title: 'Le familier', kind: 'major',
    start: { npc:'herboriste', topic:'Mère Hamel, est-ce que j\'aurai un familier ?', cond: () => reached('main', 'pages_rendues'),
             lines:['Un familier ne s\'achète pas. Il vient, si on l\'appelle au bon endroit, la nuit.', 'Le chat noir rôde à la Croix des Quatre-Chemins : il rend discrète. La fresaie niche au clocher de la Recouvrance : elle donne des yeux et du fluide. Le crapaud dort au Grand Hazé : il protège des revenants.', 'Choisis bien. On n\'en a qu\'un.'] },
    stages: [
        { id:'appel', text:'Appeler un familier, la nuit : chat noir (Croix des Quatre-Chemins), fresaie (Recouvrance) ou crapaud (Grand Hazé).', obj:{ t:'multi', any:true, parts:[
            { t:'interact', at:'lm:croix', label:'Appeler le chat noir', desc:'le chat noir, à la Croix : Discrétion +2', when:'night', act: () => { S().familier = 'chat'; } },
            { t:'interact', at:'lm:recouvrance', label:'Appeler la fresaie du clocher', desc:'la fresaie, à la Recouvrance : vue de nuit, +10 Fluide', when:'night', act: () => { S().familier = 'fresaie'; G.give('plume', 2); } },
            { t:'interact', at:'lm:haze', label:'Appeler le crapaud du marais', desc:'le crapaud, au Grand Hazé : résistance aux revenants', when:'night', act: () => { S().familier = 'crapaud'; G.give('crapaud', 2); } },
          ] } },
    ],
    reward: { xp:80, rep:{ cercle:5 } },
    onDone: () => { setFlag('familier'); G.notify(`Votre familier : ${DATA.FAMILIERS[S().familier].name}. ${DATA.FAMILIERS[S().familier].desc}`, 7, '#E8C850'); if (G.state.mapId === 'clos') G.rebuildClos(); },
};

// ================================================================== PETITES QUÊTES
Q.t_verrues = { title:'Les verrues du petit Pierre', kind:'minor',
    start:{ npc:'pierre_enfant', topic:'Fais voir tes mains, petit.', lines:['Elles sont pleines de verrues... Les autres se moquent.', 'Maman dit que les sorcières achètent les verrues. C\'est vrai ?', 'Elle dit aussi que la Mère Hamel a un sel pour ça. Mais elle veut pas que j\'aille au marais. J\'en ai sept. Je les ai comptées.'] },
    stages:[ { id:'remede', text:'Débarrasser le petit Pierre de ses sept verrues : lui porter du Sel aux verrues. La Mère Hamel en sait la recette : demandez-lui de vous apprendre ses remèdes...',
        obj:{ t:'give', npc:'pierre_enfant', item:'remede_verrues', qty:1, topic:'Tiens, prends ce papier.', lines:['Neuf grains de sel ? Je les jette sur le chemin ?', 'Et celui qui ramasse le papier, il prend les verrues ! Merci, m\'dame !'] },
        alts:[
          // pas de tour de passe-passe devant l'enfant : il faut aller porter le mal à un carrefour, de nuit
          { t:'interact', at:[65, 58], when:'night', req:{ sorts:3 }, label:'Enterrer un fil à sept nœuds au bord du carrefour', text:'faire sept nœuds à un fil et l\'enterrer de nuit au carrefour, à deux pas à l\'ouest de la Croix des Quatre-Chemins, là où les maux changent de route (Sortilèges 3)',
            lines:['Sept verrues, sept nœuds. Vous enterrez le fil au bord du carrefour, là où les quatre chemins se séparent.', 'Quand le fil aura pourri, les verrues seront parties avec le premier passant. À Taillebois, dans huit jours, Pierre aura les mains nettes.'] },
        ] } ],
    reward:{ xp:40, sous:6, rep:{ gens:3 } } };

Q.t_fievre = { title:'La fièvre du fils Leboucher', kind:'minor',
    start:{ npc:'bucheron', topic:'Vous êtes soucieux, Henri.', lines:['Mon fils a la fièvre. Trois jours.', 'Il a suivi une lumière sous les arbres, l\'autre soir. Une de ces fourolles. Depuis, il brûle, et il dit qu\'elle l\'appelle encore.', 'Le médecin de Flers coûte trop cher.'] },
    stages:[ { id:'remede', text:'Guérir le fils d\'Henri : lui porter un remède contre la fièvre. La Mère Hamel en sait la recette (demandez-lui de vous apprendre ses remèdes) ; il y faut de la verveine, rare à l\'état sauvage, qui se sème au potager...',
        obj:{ t:'give', npc:'bucheron', item:'remede_fievre', qty:1, topic:'Voici un remède pour votre fils.', lines:['...', 'Merci.', 'Prenez ce bois. Tout ce bois.'] },
        alts:[
          // ou s'en prendre à la cause : la fourolle qui lui boit sa chaleur
          { t:'defeat', enemy:'fourolle', n:1, spawn:{ at:[57, 69], type:'fourolle', count:1 }, text:'trouver et éteindre la fourolle qui rôde dans les bois de La Carneille, tout près de chez Henri : c\'est elle qui tient le garçon' },
        ] } ],
    reward:{ xp:50, items:{ bois:10 }, rep:{ gens:4 } } };

Q.t_vache = { title:'Blanchette ne donne plus de lait', kind:'minor',
    start:{ npc:'fermiere', topic:'Et votre vache, Blanchette ?', lines:['Tarie ! Sans raison. On lui a noué le pis, c\'est sûr.', 'Ma grand-mère disait qu\'il y faut un fil de lait, noué à la corne. Mais la façon de le faire, elle l\'a emportée avec elle.', 'Les sorcières savent ça. La Grande Fauchon, à la Croix des Quatre-Chemins : on dit qu\'elle en a noué plus d\'un, de pis. Alors elle doit savoir les dénouer.'] },
    stages:[ { id:'remede', text:'Rendre son lait à Blanchette : il lui faut un Fil de lait. La Grande Fauchon, à la Croix des Quatre-Chemins, en garde le secret : à vous de voir ce qu\'elle en demande...',
        obj:{ t:'give', npc:'fermiere', item:'fil_lait', qty:1, topic:'Nouez ce fil à la corne de Blanchette.', lines:['Elle meugle... elle a du lait ! Du lait !'] },
        alts:[
          // la bonne personne : celle qui noue les pis sait les dénouer, pour une alliée
          { t:'talk', npc:'fauchon', req:{ flag:'fauchon_alliee', flagText:'être son alliée' }, topic:'Fauchon, la Blanchette de Margot est tarie. C\'est de toi ?', text:'demander à la Grande Fauchon de dénouer elle-même le pis (il faut être son alliée)',
            lines:['La Blanchette ? Hé. Peut-être bien. Un soir que la Margot m\'avait regardée de travers.', 'Entre alliées, on ne se gâche pas le lait. Tiens : je souffle dessus, et c\'est dénoué. Elle aura du lait à la traite du soir.'] },
          // ou la bonne heure : veiller dans l'étable et voir ce qui s'y passe vraiment
          { t:'interact', at:[79, 45], when:'night', req:{ discret:4 }, label:'Veiller dans l\'étable de Blanchette, sans lanterne', text:'veiller de nuit dans l\'étable de Margot, sans lanterne (Discrétion 4)',
            lines:['Vers minuit, un petit bruit de succion. Pas un sort : un hérisson, pendu au pis de Blanchette. Vous le portez trois prés plus loin.', 'Au matin, le seau est plein. Margot n\'en revient pas.'] },
        ] } ],
    reward:{ xp:50, sous:12, items:{ oeuf:3 }, rep:{ gens:4 } } };

Q.t_anneau = { title:'L\'anneau de la pèlerine', kind:'minor',
    start:{ npc:'soeur', topic:'Cette pèlerine qui pleurait...', lines:['Elle a perdu l\'anneau de sa mère, près de la basilique. Personne ne le trouve.', 'Vous avez des... yeux particuliers, peut-être ?'] },
    stages:[
        { id:'chercher', text:'Chercher l\'anneau près de la Recouvrance : jetez l\'Œil de la mare, il révèle ce qui est caché.', obj:{ t:'interact', at:[99,97], label:'Ramasser l\'anneau', hidden:true, item:'anneau', lines:['Dans l\'herbe, un éclat d\'argent que vous n\'auriez jamais vu sans l\'Œil de la mare.'] } },
        { id:'rendre', text:'Rapporter l\'anneau à Sœur Thérèse.', obj:{ t:'give', npc:'soeur', item:'anneau', qty:1, topic:'J\'ai retrouvé l\'anneau.', lines:['Notre-Dame de la Recouvrance... et un peu vous. Merci.'] } },
    ],
    reward:{ xp:50, sous:8, rep:{ paroisse:8 } } };

Q.t_noye = { title:'Le pain des noyés', kind:'minor',
    start:{ npc:'pecheur', topic:'Votre cousin Jean, noyé aux gorges...', lines:['On ne l\'a jamais retrouvé. Sa mère ne dort plus.', 'Il paraît qu\'avec un pain et une chandelle allumée, posés sur l\'eau la nuit, le pain s\'arrête au-dessus du corps...'] },
    stages:[
        { id:'pain', text:'La nuit, faire dériver un pain de seigle portant une chandelle dans les gorges de la Rouvre.', obj:{ t:'interact', at:'gorges', label:'Poser le pain des noyés sur l\'eau', when:'night', need:'pain',
              lines:['Le pain dérive... et s\'arrête. Sous l\'eau, une forme pâle. Puis deux. Il n\'est pas seul.'] } },
        { id:'noyes', text:'Repousser les noyés.', obj:{ t:'defeat', enemy:'noye', n:2, spawn:{ at:'gorges', type:'noye', count:2, now:true } } },
        { id:'compte', text:'Dire à Robert le passeur où repose son cousin.', obj:{ t:'talk', npc:'pecheur', topic:'J\'ai retrouvé Jean.', lines:['... Merci. On pourra l\'enterrer. Sa mère pourra dormir.'] } },
    ],
    reward:{ xp:70, sous:10, rep:{ gens:5, paroisse:5 } } };

Q.t_essaim = { title:'L\'essaim enfui', kind:'minor',
    start:{ npc:'apiculteur', topic:'Vos abeilles vont bien ?', lines:['Un essaim s\'est sauvé ! Vers le Bois d\'Athis, au nord-est du bourg.', 'Il faut taper sur une casserole pour le rappeler. Moi, mes genoux...'] },
    stages:[
        { id:'rappel', text:'Rappeler l\'essaim dans le Bois d\'Athis.', obj:{ t:'interact', at:[37,31], label:'Taper sur une casserole', lines:['Tang ! Tang ! L\'essaim se pose sur votre tête. Vous ne bougez plus. Vous marchez très, très doucement.'] } },
        { id:'retour', text:'Ramener l\'essaim à Paul le ruchier.', obj:{ t:'talk', npc:'apiculteur', topic:'Votre essaim. Sur ma tête.', lines:['Ha ! Ne bougez pas... voilà. Dans la ruche.', 'Tenez, du miel. Beaucoup de miel.'] } },
    ],
    reward:{ xp:40, items:{ miel:5 }, rep:{ gens:3 } } };

Q.t_paquet = { title:'Le paquet du colporteur', kind:'minor',
    start:{ npc:'colporteur', topic:'Vous avez du travail pour moi ?', lines:['Justement. Un petit paquet pour Mathurin Bisson, le maréchal de Ségrie. Les gendarmes me connaissent, vous pas.', 'Ne l\'ouvrez pas. Ça sent un peu le tabac, c\'est normal.'] },
    stages:[ { id:'livrer', text:'Porter le paquet de Jacquot à Mathurin Bisson, à Ségrie-Fontaine...', enter: () => G.give('paquet'),
               obj:{ t:'give', npc:'forgeron', item:'paquet', qty:1, topic:'Un paquet de la part de Jacquot.', lines:['Ah ! Le tabac de Jacquot. Le vrai, pas celui de la Régie.', 'Il m\'a dit de vous donner ça. Un vieux livre.'], act: () => { G.give('petit_albert'); G.rep('ordre', -5); G.rep('gens', 3); } },
               alts:[ { t:'give', npc:'lecornu', item:'paquet', qty:1, topic:'Brigadier, on m\'a confié ce paquet. Il sent le tabac.', text:'le remettre au brigadier Lecornu, à Briouze',
                        lines:['De la contrebande ! Je m\'en doutais. Vous êtes une honnête fille, vous.', 'Voilà la part du dénonciateur. C\'est la loi.'], act: () => { G.rep('ordre', 12); G.rep('gens', -6); S().sous += 20; G.notify('+ 20 sous', 3, '#E8C850'); } } ] } ],
    reward:{ xp:40, sous:10 } };

Q.t_messe = { title:'Une messe pour les moines noyés', kind:'minor',
    start:{ npc:'abbe', topic:'Vous pensez aux moines du prieuré englouti ?', cond: () => reached('main', 'pages_rendues'),
            lines:['Hum. Oui. Douze moines, sous le marais, sans absolution depuis cinq siècles.', 'Je dirai leur messe. Il me faut trois cierges. Et que vous soyez là. Ne dites rien.'] },
    stages:[ { id:'cierges', text:'Apporter 3 cierges à l\'abbé Vautier (Sœur Thérèse et la mère Duval en vendent).', obj:{ t:'give', npc:'abbe', item:'cierge', qty:3, topic:'Voici trois cierges, pour les moines.', lines:['Requiem aeternam...', 'Hum. Je crois... je crois qu\'ils ont entendu.'] } } ],
    reward:{ xp:60, rep:{ paroisse:12 }, soup:-15 } };

Q.t_cidre = { title:'Le cidre d\'Augustin', kind:'minor',
    start:{ npc:'meunier', topic:'Votre pressoir tourne ?', lines:['Il tournerait, si j\'avais des pommes ! Mes pommiers ont gelé.', 'Six pommes à cidre, et je vous rends du calva.'] },
    stages:[ { id:'pommes', text:'Apporter 6 pommes à cidre à Augustin (on en cueille dans les vergers).', obj:{ t:'give', npc:'meunier', item:'pomme', qty:6, topic:'Voici des pommes.', lines:['Ça, c\'est de la pomme ! Revenez à la Saint-Michel. Non, tenez, prenez déjà ça.'] } } ],
    reward:{ xp:30, items:{ calva:2 }, sous:5, rep:{ gens:2 } } };

// ================================================================== LES RECETTES DU VAL
// Chaque recette se tient chez quelqu'un : la Mère Hamel (remèdes), la Grande Fauchon (fil de lait, poudre),
// la veuve Bazire (onguents), les pèlerines de la Recouvrance (sel bénit, eau de millepertuis), le Petit Albert
// des colporteurs (philtre de nuit, cidre de vérité). Les gens qui demandent un remède ne savent pas le faire :
// il faut aller trouver qui le sait, et payer son prix.
const teach = (...ids) => () => ids.forEach(G.learnRecipe);

Q.r_remedes = { title:'Les remèdes de la Mère Hamel', kind:'major',
    start:{ npc:'herboriste', topic:'Mère Hamel, apprenez-moi vos remèdes.', cond: () => reached('main', 'pages'),
            lines:['Mes remèdes ? Tu sais allumer un feu sous un chaudron, c\'est déjà ça. Et tu veux apprendre : c\'est comme ça qu\'on devient sorcière.',
                   'Une sorcière qui ne soigne pas, ce n\'est qu\'une jeteuse de sorts. Commençons par la fièvre.',
                   'Rapporte-moi deux écorces de saule, prises au bord de l\'eau.'] },
    stages:[
        { id:'saule', text:'Rapporter 2 écorces de saule à la Mère Hamel (au bord du Grand Hazé).',
          obj:{ t:'give', npc:'herboriste', item:'saule', qty:2, topic:'Voici l\'écorce de saule.', act: teach('remede_fievre'),
                lines:['Le saule a toujours les pieds dans l\'eau froide, et il ne prend jamais la fièvre. Voilà tout le secret.',
                       'Écorce de saule et verveine, à petit feu. Le malade sue, et la fièvre s\'en va dans le saule.'] } },
        { id:'aubepine', text:'Cueillir 3 brins d\'aubépine dans les haies et les rapporter à la Mère Hamel.',
          obj:{ t:'give', npc:'herboriste', item:'aubepine', qty:3, topic:'Voici l\'aubépine.', act: teach('remede_verrues'),
                lines:['L\'épine blanche. Pour les verrues, c\'est elle qui commande.',
                       'Aubépine et neuf grains de sel, noués dans un papier. Celui qui ramasse le papier prend les verrues. Ce n\'est pas très charitable, mais ça marche.'] } },
    ],
    reward:{ xp:80, items:{ verveine:2, sel:2 }, rep:{ gens:3 } } };

Q.r_eau = { title:'L\'eau de la Recouvrance', kind:'major',
    start:{ npc:'soeur', topic:'Ma sœur, que savent les pèlerines ?', cond: () => reached('main', 'pages'),
            lines:['Les pèlerines ? Beaucoup de choses que monsieur l\'abbé préfère ignorer.',
                   'L\'eau de la fontaine, puisée à l\'aube, chasse le mal. Allez-y à l\'aube, et regardez faire les vieilles.'] },
    stages:[
        { id:'puiser', text:'À l\'aube, puiser l\'eau de la fontaine de la Recouvrance.',
          obj:{ t:'interact', at:'lm:recouvrance', label:'Puiser l\'eau de la fontaine', when:'dawn',
                act: () => { G.give('eau_benite', 2); G.learnRecipe('sel_benit'); },
                lines:['L\'eau est si froide qu\'elle brûle les doigts. Une vieille pèlerine, à genoux, vous regarde faire.',
                       '« Avec du sel, ma fille. Toujours avec du sel. Trois pincées, et on en sème sur le seuil. »'] } },
        { id:'mille', text:'Cueillir 3 brins de millepertuis (lisières et prés fleuris).', obj:{ t:'have', item:'millepertuis', qty:3 } },
        { id:'montrer', text:'Montrer le millepertuis à Sœur Thérèse.',
          obj:{ t:'talk', npc:'soeur', topic:'J\'ai cueilli du millepertuis.', act: teach('eau_mille'),
                lines:['L\'herbe de la Saint-Jean. Le diable la déteste : de rage, il a percé ses feuilles de mille petits trous.',
                       'Faites-la tremper dans l\'eau bénite. Ce qu\'on en boit protège de ce qui vient de l\'Autre Monde.',
                       'Ne le répétez pas à monsieur l\'abbé.'] } },
    ],
    reward:{ xp:90, items:{ eau_benite:3 }, rep:{ paroisse:6 } } };

Q.r_fauchon = { title:'Les secrets de la Croix', kind:'major',
    start:{ npc:'fauchon', topic:'Fauchon, vous avez des recettes à échanger ?', cond: () => reached('main', 'pages'),
            get lines() { return [flag('fauchon_ennemie') ? 'Toi. Tu as du culot, après mes chiens. Mais un secret ne se refuse pas à qui paie, même à une ennemie : il s\'échange.' : 'Hé. On ne vend pas un secret, petite. On l\'échange.',
                   'J\'en ai deux qui pourraient te servir : le fil de lait, pour les vaches taries, et une poudre qui fait pleurer les brigands.',
                   'Commence par m\'apporter du poivre de Paris. Je n\'en ai plus, et ça me manque.']; } },
    stages:[
        { id:'poivre', text:'Apporter du poivre à la Grande Fauchon, contre le secret du fil de lait (Jacquot le colporteur, à Sainte-Opportune, en vend).',
          obj:{ t:'give', npc:'fauchon', item:'poivre', qty:1, topic:'Voici du poivre.', act: teach('fil_lait'),
                lines:['Ah ! Ça pique le nez. Écoute bien.',
                       'Le fil de lait : armoise, aubépine et sel, roulés dans un brin de laine, à petit feu. On le noue à la corne, et le lait revient.',
                       'Des pis, j\'en ai noué beaucoup, dans le temps. Alors je sais aussi les dénouer. Hé.',
                       'Pour la poudre, il faudra me rendre un service. Des chiens noirs rôdent autour de ma croix, et ceux-là ne sont pas à moi.'] } },
        { id:'chiens', text:'Chasser les chiens noirs qui rôdent autour de la Croix des Quatre-Chemins.',
          obj:{ t:'defeat', enemy:'chien_noir', n:2, spawn:{ at:'lm:croix', type:'chien_noir', count:2 } } },
        { id:'retour', text:'Revenir voir la Grande Fauchon.',
          obj:{ t:'talk', npc:'fauchon', topic:'Les chiens noirs sont partis.', act: teach('poudre_ortie'),
                lines:['Bon débarras. Une croix, ça n\'a qu\'une maîtresse.',
                       'Puisque tu rends service : la poudre. Ortie cueillie à main nue et poivre, pilés ensemble.',
                       'Une poignée au visage d\'un chauffeur, et il pleure jusqu\'au lendemain.'] } },
    ],
    reward:{ xp:100, items:{ poivre:2 }, rep:{ cercle:8 } } };

Q.r_albert = { title:'La malle du colporteur', kind:'major',
    start:{ npc:'colporteur', topic:'Jacquot, vous auriez d\'autres livres ?', cond: () => doneQ('main'),
            lines:['Des livres ? J\'en avais toute une malle ! Le Petit Albert, la Clé des songes, les almanachs...',
                   'Ce qui reste de la bande du Grand Nicolas me l\'a prise, sur la route de Ségrie. Ils se terrent dans leur vieux repaire des bois de Ménil-Hubert, et ils allument leur feu avec mes almanachs, les ânes !',
                   'Rapporte-moi ma malle, et lis dedans tout ce que tu veux.'] },
    stages:[
        { id:'malle', text:'Reprendre la malle du colporteur au repaire des bois de Ménil-Hubert, tout au nord (impossible tant qu\'un garde vous a à l\'œil).',
          obj:{ t:'interact', at:'camp:repaire', label:'Ouvrir la malle du colporteur', guarded:true, spawn:{ type:'chauffeur', count:3 },
                // les deux recettes du Petit Albert ; qui les sait déjà trouve autre chose entre les pages
                act: () => { const su = ['philtre_nuit', 'cidre_verite'].every(r => S().recipes.includes(r));
                             ['philtre_nuit', 'cidre_verite'].forEach(G.learnRecipe);
                             if (su) { S().sous += 20; G.give('poivre', 2); G.notify('Vous saviez déjà ces recettes. Mais entre deux pages, un louis oublié et du poivre : + 20 sous.', 6, '#E8C850'); } },
                lines:['La malle est à moitié brûlée. Au fond, sous une couverture, un Petit Albert tout gondolé.',
                       'Vous le feuilletez : le philtre de nuit, le cidre de vérité... Vous relisez les deux recettes jusqu\'à les savoir par cœur avant de refermer.'] } },
        { id:'retour', text:'Rapporter sa malle à Jacquot le colporteur.',
          obj:{ t:'talk', npc:'colporteur', topic:'J\'ai retrouvé votre malle.',
                lines:['Ma malle ! Bon, elle sent le roussi. Mais les almanachs sont saufs, et ça, ça se vend.', 'Tiens, pour ta peine.'] } },
    ],
    reward:{ xp:110, sous:25, rep:{ gens:4, ordre:5 } } };

Q.r_onguents = { title:'Les onguents de la nuit', kind:'major',
    start:{ npc:'bazire', topic:'Bazire, vous m\'apprendriez les onguents ?', cond: () => reached('main', 'pages_rendues'),
            lines:['Hé, hé ! Les onguents gras. Ceux qu\'on se passe sous les bras avant de partir au sabbat.',
                   'Il me faut de la jusquiame. Pas celle des cimetières de paroisse, qui pousse sous l\'eau bénite et ne vaut rien pour ça : celle des tombes de la vieille chapelle de Saint-Hazé, où plus un curé n\'a mis les pieds depuis cent ans.',
                   'Et on la cueille la nuit, sinon elle ne vaut rien.'] },
    stages:[
        { id:'jusquiame', text:'La nuit, cueillir la jusquiame aux ruines de la chapelle de Saint-Hazé.',
          obj:{ t:'interact', at:'lm:chapelle', label:'Cueillir la jusquiame entre les tombes', when:'night', item:'jusquiame', spawn:{ type:'noye', count:2 },
                lines:['Entre les tombes renversées, la jusquiame pousse grasse et pâle. Elle sent le moisi et le sommeil.'] } },
        { id:'retour', text:'Apporter la jusquiame à la veuve Bazire, au Blanc-Rocher.',
          obj:{ t:'give', npc:'bazire', item:'jusquiame', qty:1, topic:'Voici la jusquiame.', act: teach('onguent_veillee', 'onguent_vol'),
                lines:['Celle-là, oui. Regarde bien mes mains.',
                       'Jusquiame, mousse des bois et bave de crapaud : l\'onguent de la veillée. Tu deviens transparente comme un courant d\'air.',
                       'Et pour voler : genêt, gui et plume de fresaie. Mais pour ces deux-là, il faut un chaudron de cuivre et un bon métier.'] } },
    ],
    reward:{ xp:120, items:{ mousse:2, crapaud:1 }, rep:{ cercle:6 } } };

Q.r_grimoire = { title:'Le grimoire complet', kind:'major',
    start:{ npc:'herboriste', topic:'Mère Hamel, je veux connaître toutes les recettes.', cond: () => doneQ('r_remedes'),
            lines:['Toutes ? Moi-même, je ne les ai jamais toutes sues en même temps.',
                   'Il y en a chez la Fauchon, chez la Bazire, chez les bonnes sœurs, et même dans les livres du colporteur.',
                   'Douze recettes. Quand tu les auras toutes dans la tête, reviens me voir. J\'aurai quelque chose pour toi.'] },
    stages:[
        { id:'recettes', text:'Connaître les 12 recettes du chaudron (quêtes du Val, livres ou expériences au chaudron).', obj:{ t:'recipes' } },
        { id:'reciter', text:'Réciter les douze recettes à la Mère Hamel.',
          obj:{ t:'talk', npc:'herboriste', topic:'Je connais les douze recettes.',
                lines:['Douze. Récite-les-moi...', 'Bon. Bon, bon. Tu ne t\'es pas trompée une seule fois.',
                       'Tiens. C\'est mon grimoire à moi, celui que je n\'ai jamais montré à personne. Les pages sont blanches : c\'est à toi de l\'écrire, maintenant.',
                       'La sorcière du Val de Rouvre. Je suis fière de toi, ma fille.'] } },
    ],
    reward:{ xp:250, sous:30, rep:{ cercle:15, gens:5 }, equip:['grimoire_hamel'] } };

// ================================================================== CONDITIONS (req)
G.Q = Q;

G.reqOk = function(req) {
    if (!req) return true;
    const s = G.state;
    for (const [k, v] of Object.entries(req)) {
        if (DATA.SKILLS[k]) { if (G.score(k) < v) return false; }
        else if (k === 'item') { if (!G.has(v, req.qty || 1)) return false; }
        else if (k === 'sous') { if (s.sous < v) return false; }
        else if (k === 'spell') { if (!s.spells.includes(v) || s.fl < G.spellCost(v)) return false; }
        else if (k === 'flag') { if (!s.flags[v]) return false; }
        else if (k === 'rep') { if (s.rep[v[0]] < v[1]) return false; }
    }
    return true;
};
// ce qu'on affiche entre crochets ; `mine` ajoute la valeur du joueur quand elle ne suffit pas
G.reqText = function(req, mine) {
    const out = [];
    for (const [k, v] of Object.entries(req || {})) {
        if (DATA.SKILLS[k]) out.push(`${DATA.SKILLS[k].short} ${v}` + (mine && G.score(k) < v ? ` · vous ${G.score(k)}` : ''));
        else if (k === 'item') out.push(G.itemName(v) + ((req.qty || 1) > 1 ? ` ×${req.qty}` : ''));
        else if (k === 'sous') out.push(`${v} sous`);
        else if (k === 'spell') out.push(`sort : ${DATA.SPELLS[v].name}`);
        else if (k === 'flag') out.push(req.flagText || 'condition');
        else if (k === 'rep') out.push(`${DATA.FACTIONS[v[0]].name} ${v[1]}`);
    }
    return out.join(' + ');
};
G.reqPay = function(req) {
    if (!req) return;
    const s = G.state;
    if (req.item && !req.keep) G.take(req.item, req.qty || 1);
    if (req.sous) s.sous -= req.sous;
    if (req.spell) { s.fl -= G.spellCost(req.spell); s.stats.sorts++; }
    if (Object.keys(req).some(k => DATA.SKILLS[k])) G.gainXp(8);   // une épreuve réussie
};

// ================================================================== MOTEUR
G.resolve = function(at) {
    if (Array.isArray(at)) return G.snapReach(at[0], at[1]);
    if (at === 'cabin') return G.cabinSite;
    if (at === 'gue') return G.special.gue;
    if (at === 'gorges') return G.special.gorges;
    if (at.startsWith('lm:')) return GEO.landmarks[at.slice(3)];
    if (at.startsWith('camp:')) return G.camps[at.slice(5)];
    if (at.startsWith('npc:')) { const n = G.npcById(at.slice(4)); return n ? { x: n.x, y: n.y } : null; }
    return null;
};

// point fixe → case atteignable la plus proche (mémorisé)
G._snap = {};
G.snapReach = function(x, y) {
    const key = x + ',' + y;
    if (G._snap[key]) return G._snap[key];
    let best = { x, y };
    if (G.reach && !G.reach.has(key)) {
        search: for (let r = 1; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
            if (Math.abs(dx) + Math.abs(dy) !== r) continue;
            if (G.reach.has((x + dx) + ',' + (y + dy))) { best = { x: x + dx, y: y + dy }; break search; }
        }
    }
    return (G._snap[key] = best);
};

G.qs = id => G.state.quests[id];
G.stageDef = id => { const q = G.qs(id); return q && q.status === 'active' ? Q[id].stages[q.stage] : null; };
G.stageIndex = (id, sid) => typeof sid === 'number' ? sid : Q[id].stages.findIndex(st => st.id === sid);
G.whenOk = function(when) {
    if (!when) return true;
    if (when === 'night') return G.isNight();
    if (when === 'dawn') return G.isDawn();
    if (when === 'day') return !G.isNight();
    return true;
};
G.whenLabel = w => w === 'night' ? ' (la nuit, après 21 h)' : w === 'dawn' ? ' (à l\'aube, entre 5 h et 7 h)' : '';

G.startQuest = function(id) {
    if (G.state.quests[id]) return;
    G.state.quests[id] = { stage: 0, status: 'active', n: 0, parts: [], spawned: {}, alt: {} };
    const qd = Q[id];
    G.notify(`${qd.kind === 'main' ? 'Quête principale' : qd.kind === 'major' ? 'Nouvelle quête' : 'Petite quête'} : ${qd.title}`, 5, '#FFD27A');
    const cur = G.state.tracked, curOk = cur && G.state.quests[cur] && G.state.quests[cur].status === 'active';
    if (!curOk) G.state.tracked = id;
    else if (qd.kind !== 'main') G.hint('suivre', 'Nouvelle quête notée au journal. [J] puis [Espace] : choisir la quête que suit la boussole.');
    G.enterStage(id);
};

G.enterStage = function(id) {
    const q = G.qs(id), st = Q[id].stages[q.stage];
    q.n = 0; q.parts = []; q.spawned = {}; q.alt = {};
    if (st.act) G.notify(st.act, 6, '#E8C8FF');
    if (st.enter) st.enter();
    G.questEvent('enter');
};

G.advance = function(id, goto) {
    const q = G.qs(id); if (!q || q.status !== 'active') return;
    const st = Q[id].stages[q.stage];
    if (st.done) st.done();
    const target = goto !== undefined ? goto : st.next;
    if (target === 'end') q.stage = Q[id].stages.length;
    else if (target !== undefined) q.stage = G.stageIndex(id, target);
    else q.stage++;
    G.gainXp(12);
    if (q.stage < 0 || q.stage >= Q[id].stages.length) return G.completeQuest(id);
    G.enterStage(id);
    if (G.qs(id).status === 'active') G.notify(`→ ${Q[id].stages[G.qs(id).stage].text}`, 6, '#E8DCC0');
};

G.completeQuest = function(id) {
    const q = G.qs(id), qd = Q[id], r = qd.reward || {};
    q.status = 'done';
    G.notify(`Quête terminée : ${qd.title}`, 6, '#FFD27A');
    if (r.xp) G.gainXp(r.xp);
    if (r.sous) { G.state.sous += r.sous; G.notify(`+ ${r.sous} sous`, 3, '#E8C850'); }
    for (const [k, v] of Object.entries(r.items || {})) G.give(k, v);
    for (const e of r.equip || []) G.give(e, 1);
    for (const [f, v] of Object.entries(r.rep || {})) G.rep(f, v);
    if (r.soup) G.soup(r.soup, 'bonne action');
    for (const sp of r.spells || []) G.learnSpell(sp);
    if (qd.onDone) qd.onDone();
    if (G.state.tracked === id) {
        const act = Object.keys(G.state.quests).filter(k => G.state.quests[k].status === 'active');
        G.state.tracked = act.find(k => Q[k].kind === 'main') || act[0] || null;
    }
    G.save(true);
};

G.learnSpell = function(id) {
    if (G.state.spells.includes(id)) return;
    G.state.spells.push(id);
    const free = G.state.slots.indexOf(null);
    if (free >= 0) G.state.slots[free] = id;
    G.notify(`Nouveau sort : ${DATA.SPELLS[id].name}` + (free >= 0 ? ` (touche ${free + 1})` : ' — [K] pour le placer en raccourci'), 6, '#D0A8FF');
    G.questEvent('learn');
};
G.learnRecipe = function(id) {
    if (G.state.recipes.includes(id)) return;
    G.state.recipes.push(id);
    G.notify(`Nouvelle recette : ${G.itemName(DATA.RECIPES[id].out)}`, 5, '#C8F0A0');
    G.questEvent('recipe');
};

// --- vérification d'un objectif simple (hors dialogue)
G.objMet = function(o, q) {
    switch (o.t) {
        case 'have': return G.has(o.item, o.qty || 1);
        case 'learn': return G.state.spells.includes(o.spell);
        case 'flag': return flag(o.flag);
        case 'build': return !!G.state.cabin.modules[o.module];
        case 'reach': {
            if (G.state.mapId !== (o.map || 'world')) return false;
            const p = G.resolve(o.at); if (!p) return false;
            return G.whenOk(o.when) && G.dist(p.x, p.y, G.state.player.x, G.state.player.y) <= (o.r || 2);
        }
        case 'sign': return (q.parts.signs || []).length >= o.need;
        case 'recipes': return Object.keys(DATA.RECIPES).every(r => G.state.recipes.includes(r));
        default: return false;
    }
};

G.questEvent = function(kind, data) {
    if (!G.state) return;
    for (const id of Object.keys(G.state.quests)) {
        const q = G.state.quests[id];
        if (q.status !== 'active') continue;
        const st = Q[id].stages[q.stage]; if (!st) continue;
        const o = st.obj;
        if (kind === 'brew' && o.t === 'brew' && data === o.item) { G.advance(id); continue; }
        if (kind === 'build' && o.t === 'build' && data === o.module) { G.advance(id); continue; }
        if (o.t === 'multi') {
            let changed = false;
            o.parts.forEach((p, i) => {
                if (q.parts[i]) return;
                if (G.objMet(p, q)) { q.parts[i] = true; changed = true; if (p.item && p.t === 'sign') G.give(p.item); }
            });
            const doneCount = o.parts.filter((p, i) => q.parts[i]).length;
            if (o.any ? doneCount >= 1 : doneCount === o.parts.length) G.advance(id);
            else if (changed) G.notify('Objectif rempli.', 2, '#C8E0A0');
            continue;
        }
        if (['have', 'learn', 'flag', 'build', 'reach', 'recipes'].includes(o.t) && G.objMet(o, q)) G.advance(id);
    }
};

// Un objectif (principal, partie d'un « multi », ou variante) vient d'être rempli
G.finishObj = function(id, o, partIdx, goto) {
    if (o.item && o.t !== 'give') G.give(o.item, o.itemQty || 1);
    if (o.learn) G.learnSpell(o.learn);
    if (o.act) o.act();
    const q = G.qs(id);
    if (partIdx !== undefined && partIdx !== null) { q.parts[partIdx] = true; G.questEvent('part'); }
    else G.advance(id, goto !== undefined ? goto : o.goto);
};

// Un choix à plusieurs issues (devant un personnage, ou devant un lieu)
G.runChoice = function(id, npcId, o, partIdx) {
    G.openChoice(npcId, o, opt => {
        G.reqPay(opt.req);
        if (opt.act) opt.act();
        const go = () => G.finishObj(id, o, partIdx, opt.goto);
        if (opt.lines) G.say(npcId, opt.lines, go); else go();
    });
};

// --- combats de quête
G.onEnemyDefeated = function(type, e) {
    if (type === 'nicolas' && !flag('preuve_nicolas')) {
        setFlag('preuve_nicolas');
        G.notify('Le Grand Nicolas lâche tout : « C\'est Lecœur qui paie ! » (Une preuve de plus contre Lecœur.)', 7, '#F0E0A0');
    }
    for (const id of Object.keys(G.state.quests)) {
        const q = G.state.quests[id];
        if (q.status !== 'active') continue;
        const st = Q[id].stages[q.stage], o = st.obj;
        if (o.t === 'defeat' && o.enemy === type) {
            q.n++;
            if (q.n >= o.n) { G.advance(id); continue; }
            G.notify(`${DATA.ENEMIES[type].name} : ${q.n}/${o.n}`, 2.5, '#E8C8A0');
        }
        (st.alts || []).forEach((a, i) => {
            if (a.t !== 'defeat' || a.enemy !== type || G.qs(id).status !== 'active' || Q[id].stages[G.qs(id).stage] !== st) return;
            // une variante qui vise un campement précis ne compte que ses gardes, pas le premier rôdeur venu
            if (a.spawn && e && !e.quest) return;
            q.alt = q.alt || {};
            q.alt[i] = (q.alt[i] || 0) + 1;
            if (q.alt[i] >= a.n) G.advance(id, a.goto);
            else G.notify(`${DATA.ENEMIES[type].name} : ${q.alt[i]}/${a.n}`, 2.5, '#E8C8A0');
        });
    }
};

// Faire apparaître les ennemis de quête quand on approche
G.questSpawns = function() {
    if (G.state.mapId !== 'world') return;
    const px = G.state.player.x, py = G.state.player.y;
    // Un combat de quête dont les ennemis ont disparu (évanouissement, long détour, partie rechargée)
    // doit pouvoir reprendre : on fait revenir ceux qui restent à vaincre.
    const gone = type => !G.enemies.some(e => e.quest && !e.dead && e.hp > 0 && e.type === type);
    const trySpawn = (key, q, sp, at, count) => {
        if (count !== undefined && count > 0 && q.spawned[key] && gone(sp.type)) q.spawned[key] = false;
        if (q.spawned[key]) return;
        const p = G.resolve(at || sp.at); if (!p) return;
        if (!sp.now && G.dist(p.x, p.y, px, py) > 9) return;
        if (sp.now && G.dist(p.x, p.y, px, py) > 16) return;
        q.spawned[key] = true;
        const n = count === undefined ? sp.count : Math.min(sp.count, count);
        for (let i = 0; i < n; i++) G.spawnEnemy(sp.type, p.x + G.irand(-3, 3), p.y + G.irand(-3, 3), { quest:true });
        if (sp.extra) for (let i = 0; i < sp.extra.count; i++) G.spawnEnemy(sp.extra.type, p.x + G.irand(-3, 3), p.y + G.irand(-3, 3), { quest:true });
        if (!sp.now) G.hint('gardes', 'Des gardes ! Vous pouvez vous battre (F), jeter un sort ou une poudre (1-4), parlementer ([Espace] face à un homme), ou attendre la nuit pour passer sans être vue.', 9);
    };
    for (const id of Object.keys(G.state.quests)) {
        const q = G.state.quests[id];
        if (q.status !== 'active') continue;
        const st = Q[id].stages[q.stage], o = st.obj;
        if (o.t === 'defeat' && o.spawn) trySpawn('main', q, o.spawn, undefined, o.n - q.n);
        if (o.t === 'interact' && o.spawn && G.whenOk(o.when)) trySpawn('i', q, o.spawn, o.at);
        if (o.t === 'multi') o.parts.forEach((p, i) => { if (!q.parts[i] && p.t === 'interact' && p.spawn && G.whenOk(p.when)) trySpawn('p' + i, q, p.spawn, p.at); });
        (st.alts || []).forEach((a, i) => {
            if (a.t === 'defeat' && a.spawn) trySpawn('a' + i, q, a.spawn, undefined, a.n - ((q.alt || {})[i] || 0));
            if (a.t === 'interact' && a.spawn && G.whenOk(a.when)) trySpawn('a' + i, q, a.spawn, a.at);
        });
    }
};

// Un garde éveillé vous a-t-il à l'œil, près de ce point ?
G.guardsNear = function(x, y) {
    return G.enemies.some(e => !e.dead && e.hp > 0 && e.type !== 'gendarme' && G.dist(e.x, e.y, x, y) <= 6
        && e.state === 'chase' && !(e.sleep > 0) && !(e.stun > 0) && !(e.flee > 0));
};

// Objets de quête à ramasser / utiliser sur la carte du monde
G.questInteractables = function() {
    const out = [];
    if (!G.state) return out;
    for (const id of Object.keys(G.state.quests)) {
        const q = G.state.quests[id];
        if (q.status !== 'active') continue;
        const st = Q[id].stages[q.stage];
        const push = (o, partIdx) => {
            const p = G.resolve(o.at); if (!p) return;
            out.push({ qid: id, o, partIdx, x: p.x, y: p.y, visible: !o.hidden || !!G.state.buffs.oeil, ready: G.whenOk(o.when) });
        };
        if (st.obj.t === 'interact') push(st.obj);
        if (st.obj.t === 'multi') st.obj.parts.forEach((p, i) => { if (!q.parts[i] && p.t === 'interact') push(p, i); });
        (st.alts || []).forEach(a => { if (a.t === 'interact') push(a); });
    }
    return out;
};

G.useQuestInteractable = function(it) {
    const o = it.o;
    if (!it.visible) return false;
    if (!it.ready) { G.notify(`Rien à faire ici pour l'instant${G.whenLabel(o.when)}.`, 4); return true; }
    if (o.guarded && G.guardsNear(it.x, it.y)) { G.notify('On vous a à l\'œil ! Chassez les gardes, endormez-les, étourdissez-les... ou revenez sans être vue.', 4, '#E8A070'); return true; }
    if (o.need && !G.has(o.need)) { G.notify(`Il vous faut : ${G.itemName(o.need)}.`, 3); return true; }
    if (o.req && !G.reqOk(o.req)) { G.notify(`Il vous faut : ${G.reqText(o.req, true)}.`, 3); return true; }
    if (o.options) { G.say(null, o.lines, () => G.runChoice(it.qid, null, o, it.partIdx)); return true; }
    const finish = () => {
        if (o.need) G.take(o.need);
        G.reqPay(o.req);
        G.finishObj(it.qid, o, it.partIdx);
    };
    if (o.lines) G.say(null, o.lines, finish); else finish();
    return true;
};

// Options de dialogue apportées par les quêtes pour un PNJ
G.questOptions = function(npcId) {
    const opts = [];
    for (const id of Object.keys(G.state.quests)) {
        const q = G.state.quests[id];
        if (q.status !== 'active') continue;
        const st = Q[id].stages[q.stage];
        const handle = (o, partIdx) => {
            if (o.t === 'sign') {
                if (!o.npcs.includes(npcId)) return;
                q.parts.signs = q.parts.signs || [];
                if (q.parts.signs.includes(npcId)) return;
                opts.push({ label: 'Signeriez-vous une pétition pour la Mère Hamel ?', quest: true, run: () => {
                    if (G.state.rep.gens < -10) return G.say(npcId, ['Pour une sorcière ? Jamais.']);
                    q.parts.signs.push(npcId);
                    G.say(npcId, [G.pick(['Je ne sais pas écrire, mais je fais ma croix. Là.', 'Elle a soigné ma mère. Je signe.', 'Pour la vieille ? Bien sûr.']), `(Signatures : ${q.parts.signs.length}/${o.need})`], () => G.questEvent('sign'));
                } });
                return;
            }
            if (o.npc !== npcId || !['talk', 'choice', 'give'].includes(o.t)) return;
            const hasItem = o.t !== 'give' || G.has(o.item, o.qty || 1);
            const any = o.reqAny ? o.reqAny.find(G.reqOk) : null;
            const condOk = !o.cond || o.cond();
            const ok = condOk && G.reqOk(o.req) && (!o.reqAny || !!any) && hasItem;
            let label = (o.req ? `[${G.reqText(o.req, true)}] ` : '') + o.topic;
            if (!hasItem) label += `  (il faut ${G.itemName(o.item)} ×${o.qty || 1})`;
            else if (!condOk && o.why) label += `  (${o.why})`;
            else if (o.reqAny && !any) label += `  (${o.reqAny.map(r => G.reqText(r)).join(', ou ')})`;
            opts.push({ label, quest: true, enabled: ok || !!o.refuse, run: () => {
                if (!ok) { if (o.refuse) G.say(npcId, o.refuse, () => G.npcMenu(npcId)); return; }
                if (o.t === 'choice') return G.say(npcId, o.lines || [], () => G.runChoice(id, npcId, o, partIdx));
                if (o.t === 'give') G.take(o.item, o.qty || 1);
                G.reqPay(o.req); G.reqPay(any);
                G.say(npcId, o.lines || [], () => G.finishObj(id, o, partIdx));
            } });
        };
        if (st.obj.t === 'multi') st.obj.parts.forEach((p, i) => { if (!q.parts[i]) handle(p, i); });
        else handle(st.obj);
        (st.alts || []).forEach(a => handle(a));
    }
    // quêtes à démarrer
    for (const [id, qd] of Object.entries(Q)) {
        if (G.state.quests[id] || !qd.start || qd.start.npc !== npcId) continue;
        if (qd.start.cond && !qd.start.cond()) continue;
        opts.push({ label: qd.start.topic, quest: true, newQuest: true, run: () => G.say(npcId, qd.start.lines, () => G.startQuest(id)) });
    }
    return opts;
};

// Où se trouve l'objectif suivi (pour la boussole et la carte)
G.questTarget = function(id) {
    const q = G.qs(id); if (!q || q.status !== 'active') return null;
    const st = Q[id].stages[q.stage];
    const of = o => {
        if (o.t === 'sign') { const n = o.npcs.map(G.npcById).filter(n => n && !(q.parts.signs || []).includes(n.id)); return n[0] ? { x: n[0].x, y: n[0].y, map:'world' } : null; }
        if (o.npc) { const n = G.npcById(o.npc); return n && !n.hidden ? { x: n.x, y: n.y, map:'world' } : null; }
        if (o.at) { const p = G.resolve(o.at); return p ? { x: p.x, y: p.y, map:'world' } : null; }
        if (o.spawn) { const p = G.resolve(o.spawn.at); return p ? { x: p.x, y: p.y, map:'world' } : null; }
        if (o.t === 'build' || o.t === 'brew') return { x: G.cabinSite.x, y: G.cabinSite.y, map:'world', clos:true };
        return null;
    };
    if (st.obj.t === 'multi') {
        for (let i = 0; i < st.obj.parts.length; i++) if (!q.parts[i]) { const t = of(st.obj.parts[i]); if (t) return t; }
        return null;
    }
    return of(st.obj);
};

G.questText = function(id) {
    const q = G.qs(id); if (!q) return '';
    if (q.status === 'done') return 'Terminée.';
    const st = Q[id].stages[q.stage];
    let t = st.text;
    if (st.obj.t === 'multi') {
        t += '\n' + st.obj.parts.map((p, i) => {
            let d = p.desc || (p.t === 'have' ? G.itemName(p.item) : p.topic || p.label || '');
            if (p.t === 'sign') d += ` (${(q.parts.signs || []).length}/${p.need} signatures)`;
            if (p.reqAny && !q.parts[i]) d += ` — ${p.reqAny.map(r => G.reqText(r)).join(', ou ')}`;
            return `${q.parts[i] ? '✓' : '○'} ${d}${p.when && !q.parts[i] ? G.whenLabel(p.when) : ''}`;
        }).join('\n');
    }
    if (st.obj.t === 'defeat') t += `  (${q.n}/${st.obj.n})`;
    if (st.obj.t === 'recipes') { const all = Object.keys(DATA.RECIPES); t += `  (${all.filter(r => G.state.recipes.includes(r)).length}/${all.length})`; }
    if (st.obj.when && st.obj.t !== 'multi') t += G.whenLabel(st.obj.when);
    for (const a of st.alts || []) t += `\n… ou ${a.text || a.label}`;
    if (st.note) t += '\n' + st.note();
    return t;
};
