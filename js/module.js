/* The module's own settings: number, title, menu groups, start cover and job aid. Loaded before engine.js. */
window.MODULE = {
  n: 2,
  title: 'Bleeding Management',
  jobaid: 'assets/Module 2 - Bleeding management job aid.pdf',
  jobaidLabel: 'Job aid',
  groups: {
    intro: 'Introduction',
    pbm: 'Patient Blood Management',
    body: 'How the body stops bleeding',
    methods: 'Kinds of bleeding and methods',
    practice: 'Best nursing practices',
    kase: 'Patient case: John',
    end: 'Post-test and close'
  },
  cover: {
    eyebrow: 'S.P.A.R.K.S. · Module 2', title: [['Bleeding'], ['management', 'in1']], size: 84,
    sub: 'Patient Blood Management and the OR nurse',
    photo: 'assets/img/or-team.jpg', pos: '50% 35%', go: 'Start the module',
    meta: [['33', 'minutes, with the activities'], ['39', 'screens, 2 patient cases with 6 decisions'], ['CC', 'captions and a transcript in the player']]
  }
};
