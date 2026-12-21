'use strict';
// The made-up teams, people and texts shown in the screenshots.
// Names, emails and links are the same in every language. The rest has an English and a Serbian (Latin) version;
// the Cyrillic version is made from the Latin one by demo/seed.js.

const PEOPLE = {
  admin: { name: 'Jelena Kovač', email: 'jelena@example.com', role: 'admin' },
  coach: { name: 'Marko Ilić', email: 'marko@example.com', role: 'coach' },
  coach2: { name: 'Ivana Stojanović', email: 'ivana@example.com', role: 'coach' },
  ana: { name: 'Ana Petrović', email: 'ana@example.com', role: 'speaker' },
  luka: { name: 'Luka Jovanović', email: 'luka@example.com', role: 'speaker' },
  mila: { name: 'Mila Nikolić', email: 'mila@example.com', role: 'speaker' },
  stefan: { name: 'Stefan Đorđević', email: 'stefan@example.com', role: 'speaker' },
  nina: { name: 'Nina Pavlović', email: 'nina@example.com', role: 'speaker' },
  vuk: { name: 'Vuk Savić', email: 'vuk@example.com', role: 'speaker' },
  tara: { name: 'Tara Milić', email: 'tara@example.com', role: 'speaker' }, // has not confirmed the email address yet
};
// Added by the admin in the control panel, so the account still has its temporary password
const NEW_PERSON = { name: 'Petar Lazić', email: 'petar@example.com', role: 'speaker' };
const PASSWORD = 'demo-password-1';
const TEAMS = { sava: 'Sava', morava: 'Morava' };

const TEXT = {
  en: {
    skills: ['Case building', 'Rebuttal', 'Weighing', 'Points of information', 'Delivery'],
    newSkill: 'Extension',
    notes: { ana: { 0: 'Strong mechanisms, but impacts come too late in the speech.', 1: 'Answer their best argument first.' }, luka: { 2: 'Compare worlds, not only arguments.' } },
    debates: [
      { link: 'https://www.youtube.com/watch?v=aaaaaaaaaaa', motion: 'This House would make voting compulsory', comment: 'Watch how Opening Government frames the debate in the first two minutes.' },
      { link: 'https://www.youtube.com/watch?v=bbbbbbbbbbb', motion: 'This House regrets the rise of influencer culture', comment: '' },
      { link: 'https://www.youtube.com/watch?v=ccccccccccc', motion: 'This House would ban private schools', comment: 'Good example of weighing in the whip speeches.' },
    ],
    materials: [
      { link: 'https://example.com/guides/rebuttal', comment: 'Rebuttal: three ways to answer an argument' },
      { link: 'https://example.com/guides/extensions', comment: 'How to write an extension in closing half' },
      { link: 'https://example.com/guides/poi', comment: 'Points of information: when to offer and when to accept' },
    ],
    tournament: 'Belgrade Open', planned: 'Novi Sad Cup', practice: '',
    motions: ['This House would make voting compulsory', 'This House would abolish homework in primary schools'],
    transcript: [
      'Thank you, Speaker. Today we are talking about a democracy where only some people vote, and why that should worry everyone in this room.',
      'Our first argument is about representation. When turnout falls, it falls most among young people and the poor. Politicians follow the voters who show up, so their problems drop off the agenda.',
      'Our second argument is about legitimacy. A government elected by forty percent of adults speaks for a minority. Compulsory voting gives every result a stronger mandate.',
      'They will tell you this is about freedom. But you are free to spoil your ballot. We ask only that you show up, the same way we ask you to do jury service.',
      'So on our side, more people are heard, and governments answer to all of them. I am proud to propose.',
    ],
    selfNote: 'Too slow at the start. Get to the first argument within one minute.',
    coachNote: 'Clear structure. Next time, weigh legitimacy against freedom directly.',
    comments: [
      [1, 'coach', 'Good. Say why the poor vote less: that is the mechanism.'],
      [3, 'luka', 'Nice answer to their freedom point. Maybe say it earlier?'],
    ],
    general: 'Strong opening speech. Time your second argument: it ran long.',
    newComment: 'Name the jury service example in the first minute, it sets up your frame.',
  },
  sr: {
    skills: ['Izgradnja slučaja', 'Pobijanje', 'Vaganje', 'Informativna pitanja', 'Nastup'],
    newSkill: 'Ekstenzija',
    notes: { ana: { 0: 'Dobri mehanizmi, ali posledice dolaze prekasno u govoru.', 1: 'Prvo odgovori na njihov najjači argument.' }, luka: { 2: 'Poredi svetove, ne samo argumente.' } },
    debates: [
      { link: 'https://www.youtube.com/watch?v=aaaaaaaaaaa', motion: 'Ovaj dom bi uveo obavezno glasanje', comment: 'Obrati pažnju kako prva vlada postavlja debatu u prva dva minuta.' },
      { link: 'https://www.youtube.com/watch?v=bbbbbbbbbbb', motion: 'Ovaj dom žali zbog uspona kulture influensera', comment: '' },
      { link: 'https://www.youtube.com/watch?v=ccccccccccc', motion: 'Ovaj dom bi zabranio privatne škole', comment: 'Dobar primer vaganja u završnim govorima.' },
    ],
    materials: [
      { link: 'https://example.com/guides/rebuttal', comment: 'Pobijanje: tri načina da odgovoriš na argument' },
      { link: 'https://example.com/guides/extensions', comment: 'Kako da napišeš ekstenziju u drugoj polovini' },
      { link: 'https://example.com/guides/poi', comment: 'Informativna pitanja: kada da ih postaviš, a kada da ih prihvatiš' },
    ],
    tournament: 'Beogradski open', planned: 'Novosadski kup', practice: '',
    motions: ['Ovaj dom bi uveo obavezno glasanje', 'Ovaj dom bi ukinuo domaće zadatke u osnovnim školama'],
    transcript: [
      'Hvala, predsedavajuća. Danas govorimo o demokratiji u kojoj glasaju samo neki, i zašto to treba da brine sve u ovoj sali.',
      'Naš prvi argument tiče se predstavljanja. Kada izlaznost pada, najviše pada među mladima i siromašnima. Političari prate birače koji izađu, pa problemi ostalih nestaju iz plana.',
      'Naš drugi argument tiče se legitimiteta. Vlada koju je izabralo četrdeset odsto punoletnih govori u ime manjine. Obavezno glasanje daje svakom rezultatu jači mandat.',
      'Reći će vam da je ovo pitanje slobode. Ali slobodni ste da poništite listić. Tražimo samo da izađete, isto kao što tražimo da služite kao porotnik.',
      'Zato, na našoj strani više ljudi je saslušano, a vlade odgovaraju svima njima. Ponosno predlažem.',
    ],
    selfNote: 'Prespor početak. Do prvog argumenta stigni za manje od minuta.',
    coachNote: 'Jasna struktura. Sledeći put direktno izvagaj legitimitet naspram slobode.',
    comments: [
      [1, 'coach', 'Dobro. Reci zašto siromašni manje glasaju: to je mehanizam.'],
      [3, 'luka', 'Dobar odgovor na njihovu tezu o slobodi. Možda ranije?'],
    ],
    general: 'Snažan uvodni govor. Pazi na vreme kod drugog argumenta: trajao je predugo.',
    newComment: 'Pomeni primer porote već u prvom minutu, on postavlja tvoj okvir.',
  },
};

module.exports = { NEW_PERSON, PEOPLE, PASSWORD, TEAMS, TEXT };
