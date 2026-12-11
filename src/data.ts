export const images = {
  crew: "https://images.pexels.com/photos/5325913/pexels-photo-5325913.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200",
  overhead: "https://images.pexels.com/photos/5325711/pexels-photo-5325711.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200",
  makeup: "https://images.pexels.com/photos/7314229/pexels-photo-7314229.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200",
  bowling: "https://images.pexels.com/photos/5781280/pexels-photo-5781280.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200",
  arcade: "https://images.pexels.com/photos/5767690/pexels-photo-5767690.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1200",
  discoPoster: "https://images.pexels.com/videos/3582891/free-video-3582891.jpg?auto=compress&cs=tinysrgb&fit=crop&h=630&w=1200",
  discoVideo: "https://videos.pexels.com/video-files/3582891/3582891-hd_1920_1080_25fps.mp4",
};

export const features = [
  {
    icon: "key",
    number: "01",
    title: "No sign-up wall",
    copy: "A display name is the whole onboarding. No email, phone number, contacts upload, profile building, or awkward password reset.",
    accent: "lime",
    tag: "0 accounts",
  },
  {
    icon: "media",
    number: "02",
    title: "Bring the whole vibe",
    copy: "Drop photos, cursed memes, GIFs, and short videos into the room. Add a caption, react with LOL, and keep the lore moving.",
    accent: "pink",
    tag: "IMG · GIF · MP4",
  },
  {
    icon: "code",
    number: "03",
    title: "One code. Your people.",
    copy: "Every new room gets a random six-character code. Copy it or send a native invite; nobody can browse a public room directory.",
    accent: "blue",
    tag: "6 characters",
  },
  {
    icon: "route",
    number: "04",
    title: "Direct, not deposited",
    copy: "Online chat travels over encrypted WebRTC connections between browsers. There is no POOF chat history database to dig through later.",
    accent: "orange",
    tag: "P2P delivery",
  },
  {
    icon: "users",
    number: "05",
    title: "Small room energy",
    copy: "Up to eight people keeps the chaos readable. See who is actually here, catch live typing, and know when the host disconnects.",
    accent: "purple",
    tag: "8 max",
  },
  {
    icon: "trash",
    number: "06",
    title: "One-tap amnesia",
    copy: "Leaving is deliberately dramatic: one confirmation wipes every message and attachment for the whole room. No archive. No undo.",
    accent: "lime",
    tag: "1 final wipe",
  },
] as const;

export const useCases = [
  {
    title: "The after-after party",
    label: "DEBRIEF IRL",
    copy: "The night is over. The screenshots, voice-note-level explanations, and ‘who even invited them?’ analysis are just getting started.",
    image: images.bowling,
    color: "#ff78b7",
    rotate: "-2deg",
  },
  {
    title: "Fandom lockroom",
    label: "SPOILER CONTAINMENT",
    copy: "React to the finale at full volume without blasting spoilers across your main feed. Close the room when the credits stop rolling.",
    image: images.arcade,
    color: "#82d9ff",
    rotate: "1.5deg",
  },
  {
    title: "Fit check council",
    label: "TRUSTED OPINIONS ONLY",
    copy: "Send the mirror pics, compare the options, and get a decisive answer from the people who understand the assignment.",
    image: images.makeup,
    color: "#dfff57",
    rotate: "-1deg",
  },
  {
    title: "Study chaos, contained",
    label: "DEADLINE MODE",
    copy: "Share the whiteboard photo, trade last-minute context, and make the panic disappear along with the chat after submission.",
    image: images.overhead,
    color: "#ff8a54",
    rotate: "2deg",
  },
];

export const steps = [
  {
    number: "01",
    title: "Name it. Or don’t.",
    copy: "Choose a display name, give the room an optional title, and pick its color. We generate the code; you skip the account form.",
    note: "Takes about 10 seconds",
  },
  {
    number: "02",
    title: "Pass the code around",
    copy: "Copy the six-character code or share the invite link through whatever app your group already uses. The host stays inside to keep it open.",
    note: "Up to 8 people",
  },
  {
    number: "03",
    title: "Say it. Send it. Poof it.",
    copy: "Chat and share media while it matters. Anyone leaving can trigger the final wipe, clearing the live room for every connected person.",
    note: "No recovery, by design",
  },
];

export const privacyFacts = [
  {
    title: "No identity trail",
    copy: "We do not ask for an email, phone number, birthday, social login, or contact list. Your display name exists only for the session.",
  },
  {
    title: "No message archive",
    copy: "Messages and uploads are held in active browser memory. POOF does not provide a history API, backup, export, or deleted-message recovery.",
  },
  {
    title: "Direct encrypted transport",
    copy: "Peer-to-peer WebRTC uses encrypted transport. A public PeerJS service handles signaling; if a relay is required, relayed traffic remains encrypted.",
  },
  {
    title: "A code is access",
    copy: "Anyone with a live room code can try to join, so share it only with your people. Room codes are not listed publicly by POOF.",
  },
];

export const faqs = [
  {
    question: "Do I need to make an account?",
    answer: "Nope. Enter a display name and create or join. There is no password, email verification, phone number, contacts sync, or persistent profile waiting on the other side.",
  },
  {
    question: "What exactly gets deleted when someone leaves?",
    answer: "The Leave + wipe action closes the room for everyone and clears its messages, reactions, uploads, roster, and typing state from active memory. Connected guests receive the wipe before their local copies are cleared. It cannot be undone.",
  },
  {
    question: "Is POOF end-to-end encrypted?",
    answer: "Online messages use WebRTC’s encrypted peer-to-peer transport rather than a POOF message server. Public PeerJS infrastructure helps with discovery and may provide an encrypted relay on restrictive networks. We do not claim anonymity or protection for high-risk communications; use a specialized audited tool for that.",
  },
  {
    question: "Can I recover a room or its messages?",
    answer: "No. Recovery would require keeping the very history POOF is designed not to keep. If someone wipes the room or the host disconnects, start a fresh room with a new code.",
  },
  {
    question: "How do photos, memes, GIFs, and videos work?",
    answer: "You can upload an image, GIF, or video up to 2 MB in this demo, or attach a direct http(s) media URL and choose its format. Uploads travel to room members through the live connection. Social-post pages are not direct media files and may not render.",
  },
  {
    question: "Does it work without internet?",
    answer: "Only in the local fallback: a host and guests using separate tabs in the same browser can connect through BroadcastChannel. Creating or joining a room with friends on other devices requires internet access and a browser that supports WebRTC.",
  },
  {
    question: "Why is the room capped at eight people?",
    answer: "Each guest connects directly to the host, so a smaller room keeps connections reliable and the group-chat chaos manageable. This is built for your circle, not a thousand-person broadcast channel.",
  },
];
