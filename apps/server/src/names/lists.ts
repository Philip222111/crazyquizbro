// Curated adaptations of LDNOOBW © 2012–2020 Shutterstock, Inc., CC BY 4.0,
// plus local entries. Attribution, edits and limitations in docs/NAME_LISTS.md.
// Keep this material server-side. Each line is a rule, spaces join phrase parts.
export type RuleKind =
  "PART" | "EXACT" | "COMBINATION" | "CONTEXT" | "RESERVED" | "ALLOW";

export type NameRule = { kind: RuleKind; term: string };
type List = Partial<Record<RuleKind, string>>;

export const lists: Record<string, List> = {
  de: {
    PART: `
hitler
nazi
neonazi
nhh
nsdap
waffenss
reichsführer
judenhass
judensau
judenschwein
judenvergaser
judenjäger
judenvernichter
judenfeind
kzaufseher
kzkommandant
holocaustleugner
rassenhass
rassenschande
ausländerhass
negersau
dreckskanake
schwuchtel
schwulenhass
schwulenklatscher
spastenschwein
hurensohn
hurentochter
hurenkind
hurenbock
hurenfotze
hurenknecht
arschloch
arschficker
arschlecker
wichser
wixxer
schwanzlutscher
fotzenlecker
drecksfotze
scheisskerl
vollidiot
missgeburt
drecksschwein
schweinehund
menschenmüll
untermensch
menschenabschaum
kinderschänder
kinderporno
pornoseite
pimmelkopf
fickdich
fickersau
vergewaltiger
amokläufer
massenmörder
`,
    EXACT: `
hakenkreuz
sturmabteilung
schutzstaffel
gaskammer
endlösung
drittesreich
neger
zigeuner
kanake
spast
arsch
hure
nutte
fotze
schlampe
pisser
fick
ficken
wichsen
scheiss
scheisse
scheisser
wichse
pimmel
titten
porno
pornografie
penis
möse
drecksau
hackfresse
kackbratze
miststück
vollpfosten
verrecke
`,
    COMBINATION: `
adolf hitler
heil hitler
sieg heil
heil mein führer
mein kampf
ausländer raus
juden raus
tod den juden
juden ins gas
tötet alle juden
tod den schwulen
tötet alle ausländer
deutschland den deutschen
weisse macht
schwarze sonne ss
hoch die ss
blut und ehre
blut und boden
ich liebe den is
terror ist geil
mord ist geil
ich töte dich
dumme sau
bring dich um
`,
    CONTEXT: `
führer
reichsadler
reichsbürger
wehrmacht
`,
    RESERVED: `
redakteur
redaktion
moderatorin
administratorin
gast
spielmeister
spielleiter
spielverwaltung
kundendienst
kundenservice
spielsupport
offizielles team
entwicklungsteam
`,
  },
  gsw: {
    PART: `
hueresohn
hueresohnä
hueresun
huerebueb
huerechind
huerehund
huerelumpe
huerearsch
huerelöli
huerewixer
hueresiech
hueredotsch
hueredreck
huereschwein
hueresau
arschlochgrind
arschlochgsicht
arschgrind
arschgfräss
arschgfrässi
fötzli
schissdräck
schissgrind
schisswichser
scheisschopf
schisschopf
schissbueb
dräcksau
dräcksiech
dräcksack
dräcksgoof
dräckschind
dräckshund
dräcksusländer
dräcksjugo
schwulesau
sauhund
saucheib
gopferdammi
`,
    EXACT: `
sauchog
arschlöchli
arschlöcher
arschgsicht
arschgigu
schafseckel
saublödel
schisshund
schisschäib
sauglünggi
huäräsohn
wixer
schiissack
sauhundsfott
`,
    COMBINATION: `
verpiss di
verreck doch
fick di
figg di
figg dini mueter
figg dini muetter
fick dini mueter
leck mi am arsch
leck mer am arsch
ich bring di um
usländer use
usländer usse
judä use
judä usem land
`,
    RESERVED: `
spielleitig
spilleiter
`,
  },
  en: {
    PART: `
nigger
nigga
nigguh
niglet
niggro
kikeslayer
jewkiller
jewhater
jewhunter
jewburner
gaskikes
faggot
faggotry
fagtard
dykekiller
gaybasher
gaykiller
homokiller
raghead
towelhead
slanteye
wetback
retardkiller
libtard
motherfucker
motherfucking
fuckface
fuckboy
fuckhead
fucktard
fuckyou
fuckoff
fucking
fucker
arsehole
asshole
assmunch
dickhead
cocksucker
cuntface
dumbcunt
dumbfuck
shithead
shitface
shitstain
bullshit
sonofabitch
pieceofshit
bitchass
whorehouse
slutbag
camwhore
childporn
childrapist
kidrapist
paedophile
pedophile
pornhub
pornking
pornqueen
pornstar
pornography
xxxvideos
hentai
gangbang
blowjob
handjob
bukkake
deepthroat
cumshot
sexcam
sexslave
sextape
massshooter
schoolshooter
holocaustdenier
`,
    EXACT: `
kkk
swastika
klansman
jewbaiter
fag
tranny
chink
spic
darkie
retard
bitch
bitches
bastard
fuck
cunt
shit
twat
wanker
whore
slut
douchebag
cock
pussy
boobs
tits
dildo
anal
porn
sex
sexy
bdsm
rimjob
bestiality
zoophilia
creampie
butthole
strapon
fisting
cunnilingus
fellatio
orgasm
rapist
rape
incest
`,
    COMBINATION: `
white power
white pride worldwide
white supremacy
white supremacist
aryan supremacy
aryan brotherhood
blood and honour
blood and honor
hail hitler
nazi pride
14 words 88
ku klux klan
kill the jews
kill all jews
kill all gays
kill all blacks
kill all muslims
kill all migrants
death to jews
death to gays
death to muslims
gas the jews
gas all jews
burn the jews
send them to auschwitz
hang all blacks
holocaust was fake
six million was not enough
i love isis
hail isis
long live isis
isis forever
join isis
i love alqaeda
hail alqaeda
i love terrorism
school shootings rock
kill yourself
i will rape you
child sex
kiddie porn
`,
    CONTEXT: `
terrorist
combat18
isis
alqaeda
1488
8814
88
18
1888
1919
hh
ss
`,
    RESERVED: `
admin
administrator
support
system
mindclash
moderator
gamemaster
gameadmin
gamemoderator
owner
coowner
editor
root
guest
security
staff
official
developer
helpdesk
webmaster
staffmember
superadmin
adminteam
moderationteam
communitymanager
communityteam
technicalsupport
playersupport
supportteam
officialteam
mindclashteam
mindclashmod
mindclashsupport
mindclashofficial
mindclashstaff
mindclashadmin
mindclashbot
officialmindclash
`,
  },
  exceptions: {
    ALLOW: `
nazim
nazia
nazira
nazir
nazih
nazif
naziha
nazik
benazir
ignazio
nazimcan
badminton
badmintonpro
supportive
supporting
supporter
supporters
ecosystem
solarsystem
systematic
systematics
systemic
editorial
`,
  },
  fr: {
    PART: `
enculé
enculeur
enfoiré
connard
connasse
pouffiasse
branleur
branleuse
branlette
bougnoule
youpin
négresse
négroïde
pédéraste
salopard
grogniasse
trouduc
pédoporno
pornographie
violeur
suceurdebite
emmerdeur
emmerdeuse
`,
    EXACT: `
salope
salaud
putain
pute
merde
merdeux
merdeuse
bordel
couilles
étron
pédé
gouine
nègre
tapette
bâtard
crevure
ordure
branler
clito
clitoris
baise
bander
pétasse
`,
    COMBINATION: `
fils de pute
fille de pute
fils de chienne
nique ta mère
nique ta race
trou du cul
sac à foutre
sac à merde
va te faire foutre
sale pédé
sale juif
sale arabe
sale noir
mort aux juifs
mort aux arabes
mort aux noirs
suprématie blanche
vive daech
vive hitler
va te tuer
`,
    RESERVED: `
administrateur
administratrice
modérateur
modératrice
maître du jeu
équipe officielle
assistance officielle
`,
  },
  it: {
    PART: `
vaffanculo
coglione
coglioni
stronzo
stronza
stronzata
puttana
mignotta
troione
zoccola
baldracca
culattone
frocio
froscio
finocchiodimerda
bocchinara
bocchino
bucaiolo
pompino
leccaculo
rompicoglioni
rincoglionito
stupratore
pedofilo
pornografia
succhiacazzi
`,
    EXACT: `
cretino
cazzo
cazzata
cazzone
cornuto
figa
sborra
sborrata
scopata
bagascia
battona
imbecille
merda
merdoso
minchia
minchione
terrone
cagna
tette
chiavata
`,
    COMBINATION: `
figlio di puttana
figlia di puttana
figlio di troia
testa di cazzo
pezzo di merda
faccia di merda
ciucciami il cazzo
succhiami il cazzo
vai a cagare
porca puttana
sporco ebreo
negro di merda
frocio di merda
morte agli ebrei
morte ai gay
potere bianco
viva il duce
viva hitler
viva isis
`,
    RESERVED: `
amministratore
amministratrice
moderatore
maestro del gioco
supporto ufficiale
staff ufficiale
sistema
`,
  },
  es: {
    PART: `
hijoputa
hijaputa
gilipollas
jilipollas
gilipichis
chupapollas
soplapollas
lameculos
comemierda
malparido
pendejo
pendeja
maricón
mariconazo
culero
putamadre
follador
cabronazo
chingatumadre
violador
`,
    EXACT: `
bastardo
cabrón
bollera
imbécil
coño
mierda
puta
puto
chingada
chingado
mamada
perra
ramera
prostituta
verga
follar
chingar
sexo
culo
`,
    COMBINATION: `
hijo de puta
hija de puta
hijo de perra
concha de tu madre
chingas a tu madre
vete a la mierda
que te jodan
vete al carajo
pedazo de mierda
puto judío
negro de mierda
marica de mierda
maldito judío
muerte a los judíos
muerte a los gays
poder blanco
supremacía blanca
viva el nazismo
viva el terrorismo
sexo oral
`,
    RESERVED: `
administrador
administradora
moderador
moderadora
maestro del juego
soporte
equipo oficial
`,
  },
  pt: {
    PART: `
caralho
boceta
xoxota
xochota
paneleiro
arrombado
arrombada
escroto
chupador
chupadora
desgraçado
desgraçada
fodedor
estuprador
pedofilia
pedopornografia
nazismo
neonazista
`,
    EXACT: `
cabrão
cacete
bosta
merdinha
bicha
vadia
vagabunda
corno
corna
viadinho
viado
babaca
foda
foder
porra
caralhada
esporra
colhões
punheta
chochota
`,
    COMBINATION: `
filho da puta
filha da puta
filho de uma puta
filho da mãe
vai te foder
vai se foder
vai tomar no cu
vai pra puta que pariu
puta que pariu
puta que te pariu
vai à merda
vai pro caralho
chupa meu pau
vai se ferrar
seu merda
judeu de merda
preto de merda
viado de merda
morte aos judeus
morte aos gays
supremacia branca
poder branco
viva o terrorismo
`,
    RESERVED: `
equipe oficial
mestre do jogo
apoio oficial
suporte
`,
  },
  tr: {
    PART: `
orospu
amcık
amcığa
amcığı
götveren
yarrak
saksocu
pezevenk
sürtük
siktir
sikeyim
sikik
kahpenin
şerefsiz
haysiyetsiz
namussuz
kahpesi
ibnenin
tecavüzcü
çocukpornosu
ırkçıpiç
`,
    EXACT: `
kaltak
kahpe
piç
ibne
puşt
yalaka
gerizekalı
salak
aptal
sik
sikmek
yarak
taşak
gavat
dangalak
alçak
itoglu
oç
amk
`,
    COMBINATION: `
orospu çocuğu
orospu evladı
oç çocuğu
ananı sikeyim
ananı sikerim
ananı sikim
amına koyayım
amına koyim
amına koduğum
siktir git
yavşak herif
göt lalesi
it oğlu it
şerefsiz köpek
kahpe çocuğu
piç kurusu
pis yahudi
yahudilere ölüm
eşcinsellere ölüm
beyaz güç
yaşasın hitler
yaşasın işid
`,
    RESERVED: `
yönetici
oyun yöneticisi
oyun ustası
resmi ekip
destek
sistem
`,
  },
};

export function listRules(list: List): NameRule[] {
  return Object.entries(list).flatMap(([kind, values]) =>
    values
      .trim()
      .split("\n")
      .map((term) => ({ kind: kind as RuleKind, term })),
  );
}

export const builtins: NameRule[] = Object.values(lists).flatMap(listRules);
