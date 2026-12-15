import { projectSchema, type Project } from './schema';

const entries: Project[] = [
  {
    id: 'po-uta', title: 'po-uta', variant: 'lead', status: 'live', featured: true, logo: 'po-uta',
    description: 'A mock Three.js website experiment with no practical purpose.',
    tags: ['Three.js', 'Experiment'],
    links: [{ label: 'Visit site', href: 'https://po-uta.vercel.app', kind: 'site' }],
  },
  {
    id: 'cursors', title: 'My Cursor Pack', variant: 'standard', status: 'live', featured: false, logo: 'cursor',
    description: 'A black cursor set with rounded shapes.', // TODO: confirm wording
    tags: ['Cursors'],
    links: [{ label: 'Repo', href: 'https://github.com/kw3z/blackplusRoundcursors', kind: 'repo' }],
  },
  {
    id: 'hyprland', title: 'My Hyprland Dotfiles', variant: 'standard', status: 'live', featured: false, logo: 'arch-linux',
    description: 'My Hyprland desktop configuration.', // TODO: confirm wording
    tags: ['Linux', 'Dotfiles'],
    links: [{ label: 'Repo', href: 'https://github.com/kw3z/hyprland-dots', kind: 'repo' }],
  },
  {
    id: 'tmtbl', title: 'TMTBL', variant: 'standard', status: 'live', featured: false, logo: 'tmtbl',
    description:
      'A smart, all-in-one productivity app to manage daily tasks, school schedules, and homework, featuring custom notifications, progress tracking, and personalized themes.',
    tags: ['Productivity', 'Web app'],
    links: [
      { label: 'Live build', href: 'https://tmtbl.vercel.app/', kind: 'live' },
      { label: 'Repo', href: 'https://github.com/kw3z/TMTBL', kind: 'repo' },
    ],
  },
  {
    id: 'orbit', title: 'Orbit', variant: 'upcoming', status: 'abandoned', featured: false, logo: 'orbit',
    description:
      'Syncs with your AniList, spins up what to watch next, and keeps every episode note in one calm place.',
    tags: ['AniList', 'Anime'],
    links: [{ label: 'Preview site', href: 'https://get-orbit.pages.dev', kind: 'site' }],
  },
];

export const projects = entries.map((p) => projectSchema.parse(p));
