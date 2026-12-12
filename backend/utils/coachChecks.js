const REPO_CHECKS = [
  {
    key: 'title_hook',
    label: 'Clear title & 1-line hook',
    passSub: 'Project purpose & overview',
    failSub: 'Missing a clear title or summary',
    rule: 'The README has a clear project title and a one-line summary of what the project does.',
  },
  {
    key: 'tech_stack',
    label: 'Tech stack breakdown',
    passSub: 'Core frameworks, DB & tooling',
    failSub: 'No tech stack listed',
    rule: 'The README lists the technologies, frameworks, or databases used.',
  },
  {
    key: 'quickstart',
    label: 'Quickstart instructions',
    passSub: 'Install & run steps present',
    failSub: 'Missing setup or run steps',
    rule: 'The README explains how to install and run the project.',
  },
  {
    key: 'architecture',
    label: 'Architecture & endpoints',
    passSub: 'Structure or usage documented',
    failSub: 'No flow or usage examples',
    rule: 'The README explains the structure, main features, or endpoints, or shows usage examples.',
  },
  {
    key: 'live_demo',
    label: 'Live demo or preview',
    passSub: 'Visitors can see it working',
    failSub: 'Recruiters bounce without proof',
    rule: 'The README links a live demo, screenshots, or a GIF.',
  },
];

const PROFILE_CHECKS = [
  {
    key: 'profile_readme',
    label: 'Profile README exists',
    passSub: 'First impression is set',
    failSub: 'No profile README yet',
    rule: 'A profile README exists and has real content.',
  },
  {
    key: 'bio',
    label: 'Clear bio',
    passSub: 'Says what you do',
    failSub: 'Bio is empty or vague',
    rule: 'The GitHub bio is set and says what the person does.',
  },
  {
    key: 'role_clarity',
    label: 'Role clarity',
    passSub: 'Role is easy to spot',
    failSub: 'Role or target job unclear',
    rule: "The person's role, or the kind of work they are looking for, is clear.",
  },
  {
    key: 'contact_links',
    label: 'Contact channels',
    passSub: 'Recruiters can reach you',
    failSub: 'No website or contact link',
    rule: 'A website, LinkedIn, or another contact channel is provided.',
  },
  {
    key: 'featured_work',
    label: 'Featured projects',
    passSub: 'Best work is highlighted',
    failSub: 'No projects highlighted',
    rule: 'The profile highlights specific projects.',
  },
];

const checksFor = (kind) => (kind === 'profile' ? PROFILE_CHECKS : REPO_CHECKS);

module.exports = { REPO_CHECKS, PROFILE_CHECKS, checksFor };