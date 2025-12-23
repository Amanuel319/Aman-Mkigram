// Service to fetch videos from external sources
// Using public sample MP4 videos that are easy to play in browsers
// For production, replace with real APIs (YouTube, Pexels, etc.)

const SAMPLE_VIDEOS = [
  {
    id: 'external-1',
    video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://peach.blender.org/wp-content/uploads/title_anouncement.jpg',
    title: 'Big Buck Bunny',
    author: 'Blender Foundation',
    authorAvatar: 'https://download.blender.org/branding/community/blender_community_badge_white.png',
    views: '1.2M',
    likes: '45K',
    isExternal: true
  },
  {
    id: 'external-2',
    video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnail: 'https://orange.blender.org/wp-content/themes/orange/images/common/orange-header.jpg',
    title: 'Elephants Dream',
    author: 'Blender Foundation',
    authorAvatar: 'https://download.blender.org/branding/community/blender_community_badge_white.png',
    views: '890K',
    likes: '32K',
    isExternal: true
  },
  {
    id: 'external-3',
    video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    thumbnail: 'https://durian.blender.org/wp-content/uploads/2010/05/sintel_poster-690x1024.jpg',
    title: 'Sintel',
    author: 'Blender Foundation',
    authorAvatar: 'https://download.blender.org/branding/community/blender_community_badge_white.png',
    views: '2.1M',
    likes: '78K',
    isExternal: true
  },
  {
    id: 'external-4',
    video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnail: 'https://mango.blender.org/wp-content/uploads/2013/05/Tears-of-Steel-Poster-690x1024.jpg',
    title: 'Tears of Steel',
    author: 'Blender Foundation',
    authorAvatar: 'https://download.blender.org/branding/community/blender_community_badge_white.png',
    views: '1.5M',
    likes: '56K',
    isExternal: true
  },
  {
    id: 'external-5',
    video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/SubaruOutbackOnStreetAndDirt.jpg',
    title: 'Subaru Outback',
    author: 'Sample Videos',
    authorAvatar: 'https://www.svgrepo.com/show/530364/video-camera.svg',
    views: '3.2M',
    likes: '120K',
    isExternal: true
  },
  {
    id: 'external-6',
    video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4',
    thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/VolkswagenGTIReview.jpg',
    title: 'Volkswagen GTI Review',
    author: 'Sample Videos',
    authorAvatar: 'https://www.svgrepo.com/show/530364/video-camera.svg',
    views: '980K',
    likes: '41K',
    isExternal: true
  },
  {
    id: 'external-7',
    video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/WeAreGoingOnBullrun.jpg',
    title: 'We Are Going On Bullrun',
    author: 'Sample Videos',
    authorAvatar: 'https://www.svgrepo.com/show/530364/video-camera.svg',
    views: '2.8M',
    likes: '95K',
    isExternal: true
  },
  {
    id: 'external-8',
    video: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    thumbnail: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerJoyrides.jpg',
    title: 'For Bigger Joyrides',
    author: 'Sample Videos',
    authorAvatar: 'https://www.svgrepo.com/show/530364/video-camera.svg',
    views: '1.7M',
    likes: '63K',
    isExternal: true
  }
];

// Fetch external videos (simulated API call)
export const fetchExternalVideos = async (page = 1, limit = 5) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // In a real app, you would fetch from an API like:
  // const response = await fetch(`https://api.pexels.com/videos/search?query=nature&per_page=${limit}&page=${page}`, {
  //   headers: { 'Authorization': 'YOUR_API_KEY' }
  // });
  // return response.json();
  
  // For infinite scroll, cycle through videos
  const startIndex = ((page - 1) * limit) % SAMPLE_VIDEOS.length;
  const endIndex = startIndex + limit;
  let videos;
  
  if (endIndex <= SAMPLE_VIDEOS.length) {
    videos = SAMPLE_VIDEOS.slice(startIndex, endIndex);
  } else {
    // Wrap around for infinite scroll
    videos = [
      ...SAMPLE_VIDEOS.slice(startIndex),
      ...SAMPLE_VIDEOS.slice(0, endIndex - SAMPLE_VIDEOS.length)
    ];
  }
  
  // Add unique IDs for each page to avoid duplicates
  const videosWithIds = videos.map((video, idx) => ({
    ...video,
    id: `${video.id}-page-${page}-${idx}`
  }));
  
  return {
    videos: videosWithIds,
    hasMore: true, // Always return true for infinite scroll
    nextPage: page + 1
  };
};

// Convert external video to reel format
export const formatExternalVideo = (video) => {
  return {
    _id: video.id,
    video: video.video,
    content: video.title,
    userId: {
      _id: video.author.toLowerCase().replace(/\s+/g, ''),
      name: video.author,
      username: video.author.toLowerCase().replace(/\s+/g, ''),
      avatar: video.authorAvatar
    },
    likes: [],
    comments: [],
    views: video.views,
    isExternal: true,
    createdAt: new Date().toISOString()
  };
};
