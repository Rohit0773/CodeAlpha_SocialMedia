const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://test:test@vibely-cluster.mongodb.net/vibely?retryWrites=true&w=majority';

const sampleUsers = [
  {
    name: 'Alex Rivera',
    username: 'alex_rivera',
    email: 'alex@example.com',
    password: 'password123',
    profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face',
    coverImage: 'https://images.unsplash.com/photo-1511512578047-d1d3ac87d5e0?w=1200&h=400&fit=crop',
    bio: 'Software engineer | Photo enthusiast | 🌄 Travel lover',
    location: 'San Francisco, CA',
    website: 'https://alex.rivera.dev',
  },
  {
    name: 'Sophie Chen',
    username: 'sophie_chen',
    email: 'sophie@example.com',
    password: 'password123',
    profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face',
    coverImage: 'https://images.unsplash.com/photo-1527443223126-e22e1f762d4e?w=1200&h=400&fit=crop',
    bio: 'Digital artist | Creator | 🎨 Art lover',
    location: 'Los Angeles, CA',
  },
  {
    name: 'Marcus Johnson',
    username: 'marcus_j',
    email: 'marcus@example.com',
    password: 'password123',
    profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face',
    coverImage: 'https://images.unsplash.com/photo-1518717881144-4df110b6b6f5?w=1200&h=400&fit=crop',
    bio: 'Travel blogger | Foodie | 🌍 Explorer',
    location: 'New York, NY',
    website: 'https://marcus.ventures',
  },
  {
    name: 'Emily Rodriguez',
    username: 'emily_r',
    email: 'emily@example.com',
    password: 'password123',
    profilePicture: 'https://images.unsplash.com/photo-1544005313-94ddf0371f00?w=150&h=150&fit=crop&crop=face',
    coverImage: 'https://images.unsplash.com/photo-1533138585296-5b76256cad0a?w=1200&h=400&fit=crop',
    bio: 'Fitness enthusiast | Yoga lover | 💪 Health first',
    location: 'Miami, FL',
  },
  {
    name: 'Jordan Kim',
    username: 'jordan_kim',
    email: 'jordan@example.com',
    password: 'password123',
    profilePicture: 'https://images.unsplash.com/photo-1522071820081-009f0120f566?w=150&h=150&fit=crop&crop=face',
    coverImage: 'https://images.unsplash.com/photo-1552590962-11e9d64c1d7e?w=1200&h=400&fit=crop',
    bio: 'Tech reviewer | Gadget lover | 🤖 Geek',
    location: 'Seattle, WA',
  },
  {
    name: 'Olivia Martinez',
    username: 'olivia_m',
    email: 'olivia@example.com',
    password: 'password123',
    profilePicture: 'https://images.unsplash.com/photo-1527841947671-3e91b3f71198?w=150&h=150&fit=crop&crop=face',
    coverImage: 'https://images.unsplash.com/photo-1493552393561-7744e46bd3c3?w=1200&h=400&fit=crop',
    bio: 'Foodie | Cooking experiments | 🍝 Gastronomy lover',
    location: 'Chicago, IL',
  },
  {
    name: 'Liam Thompson',
    username: 'liam_t',
    email: 'liam@example.com',
    password: 'password123',
    profilePicture: 'https://images.unsplash.com/photo-1500648767791-002dd01ab7f9?w=150&h=150&fit=crop&crop=face',
    coverImage: 'https://images.unsplash.com/photo-1517665423637-e6d51b4b34e1?w=1200&h=400&fit=crop',
    bio: 'Music producer | DJ | 🎧 Sound hunter',
    location: 'Boston, MA',
  },
  {
    name: 'Ava Williams',
    username: 'ava_w',
    email: 'ava@example.com',
    password: 'password123',
    profilePicture: 'https://images.unsplash.com/photo-1488426862026dfed115239?w=150&h=150&fit=crop&crop=face',
    coverImage: 'https://images.unsplash.com/photo-1506905975414-538f30abaa48?w=1200&h=400&fit=crop',
    bio: 'Fashion blogger | Style icon | 👠 Trendsetter',
    location: 'Milan, Italy',
  }
];

const samplePosts = [
  {
    userIndex: 0,
    caption: 'Sunset vibes at the beach 🌅 #sunset #beach #nature',
    image: 'https://images.unsplash.com/photo-1507413049214-3dba115fbcce?w=800&h=800&fit=crop',
    hashtags: ['sunset', 'beach', 'nature', 'photography'],
  },
  {
    userIndex: 1,
    caption: 'Working on my latest digital art piece 🎨 #digitalart #artist #creativity',
    image: 'https://images.unsplash.com/photo-1563986769728-9aaa764ba13d?w=800&h=800&fit=crop',
    hashtags: ['digitalart', 'artist', 'creativity', 'procreate'],
  },
  {
    userIndex: 2,
    caption: 'New city exploration 🌆 #city #travel #explore',
    image: 'https://images.unsplash.com/photo-1518717881144-4df110b6b6f5?w=800&h=800&fit=crop',
    hashtags: ['city', 'travel', 'explore', 'architecture'],
  },
  {
    userIndex: 3,
    caption: 'Just finished my morning yoga session 🧘‍♀️ #yoga #fitness #wellness',
    image: 'https://images.unsplash.com/photo-1544367567-08cdb70a23e5?w=800&h=800&fit=crop',
    hashtags: ['yoga', 'fitness', 'wellness', 'morning'],
  },
  {
    userIndex: 4,
    caption: 'New gadget review: The future of tech 🤖 #tech #gadgets #review',
    image: 'https://images.unsplash.com/photo-1511707076531-83f513af87d3?w=800&h=800&fit=crop',
    hashtags: ['tech', 'gadgets', 'review', 'ai'],
  },
  {
    userIndex: 5,
    caption: 'Italian food night 🍝 #italian #foodie #cuisine',
    image: 'https://images.unsplash.com/photo-1555396235-6e04c3b75c2a?w=800&h=800&fit=crop',
    hashtags: ['italian', 'foodie', 'cuisine', 'dinner'],
  },
  {
    userIndex: 6,
    caption: 'Music production in the studio 🎧 #music #producer #studio',
    image: 'https://images.unsplash.com/photo-1581091013453-5d97d12f5f3d?w=800&h=800&fit=crop',
    hashtags: ['music', 'producer', 'studio', 'recording'],
  },
  {
    userIndex: 7,
    caption: 'Street style fashion ✨ #fashion #streetstyle #ootd',
    image: 'https://images.unsplash.com/photo-1521534506207-7a8ba13233f4?w=800&h=800&fit=crop',
    hashtags: ['fashion', 'streetstyle', 'ootd', 'style'],
  },
  {
    userIndex: 0,
    caption: 'Weekend hiking adventure 🏔️ #hiking #mountains #outdoors',
    image: 'https://images.unsplash.com/photo-1501193111853-2d1748d8f14e?w=800&h=800&fit=crop',
    hashtags: ['hiking', 'mountains', 'outdoors', 'weekend'],
  },
  {
    userIndex: 1,
    caption: 'Coffee ☕️ is the fuel of my day #coffee #caffeine #morning',
    image: 'https://images.unsplash.com/photo-1517336714885-11d1f5d987f8?w=800&h=800&fit=crop',
    hashtags: ['coffee', 'caffeine', 'morning', 'breakfast'],
  },
  {
    userIndex: 2,
    caption: 'New photography series: Urban Lights 🌃 #photography #urban #light',
    image: 'https://images.unsplash.com/photo-1518037282955-137b6c20d0b4?w=800&h=800&fit=crop',
    hashtags: ['photography', 'urban', 'light', 'night'],
  },
  {
    userIndex: 3,
    caption: 'Progress update: 30 days of consistency 💪 #fitness #progress #30days',
    image: 'https://images.unsplash.com/photo-1518760571416-7e03acf380d5?w=800&h=800&fit=crop',
    hashtags: ['fitness', 'progress', '30days', 'workout'],
  },
  {
    userIndex: 4,
    caption: 'Tech talk: AI and the future 🤖💡 #ai #future #technology',
    image: 'https://images.unsplash.com/photo-1517665423637-e6d51b4b34e1?w=800&h=800&fit=crop',
    hashtags: ['ai', 'future', 'technology', 'innovation'],
  },
  {
    userIndex: 5,
    caption: 'Pasta perfection 🍝 #italian #food #pasta #yum',
    image: 'https://images.unsplash.com/photo-1555396235-6e04c3b75c2a?w=800&h=800&fit=crop',
    hashtags: ['italian', 'food', 'pasta', 'yum'],
  },
  {
    userIndex: 6,
    caption: 'Live performance tonight 🎤 #live #music #concert',
    image: 'https://images.unsplash.com/photo-1582211262275-6db0a1a1f4f8?w=800&h=800&fit=crop',
    hashtags: ['live', 'music', 'concert', 'performance'],
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB for seeding');

    // Clear existing data
    await User.deleteMany({});
    await Post.deleteMany({});
    await Comment.deleteMany({});
    await Notification.deleteMany({});

    // Create users
    const createdUsers = [];
    for (const userData of sampleUsers) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(userData.password, salt);
      
      const user = new User({
        ...userData,
        password: hashedPassword
      });
      await user.save();
      createdUsers.push(user);
    }
    console.log(`${createdUsers.length} users created`);

    // Create posts
    for (const postData of samplePosts) {
      const user = createdUsers[postData.userIndex];
      const post = new Post({
        user: user._id,
        caption: postData.caption,
        image: postData.image,
        hashtags: postData.hashtags
      });
      await post.save();
    }
    console.log(`${samplePosts.length} posts created`);

    // Create some follow relationships
    // User 0 follows users 2, 4, 6
    // User 1 follows users 3, 5, 7
    // User 2 follows users 0, 5, 6
    // User 3 follows users 1, 4, 7
    // etc.
    const followRelationships = [
      [0, [2, 4, 6]], [1, [3, 5, 7]], [2, [0, 5, 6]], 
      [3, [1, 4, 7]], [4, [0, 2, 6]], [5, [1, 3, 7]],
      [6, [0, 2, 4]], [7, [1, 3, 5]]
    ];

    for (const [followerId, followingIds] of followRelationships) {
      const follower = createdUsers[followerId];
      for (const followingId of followingIds) {
        const following = createdUsers[followingId];
        follower.following.push(following._id);
        following.followers.push(follower._id);
      }
      await follower.save();
    }
    console.log('Follow relationships created');

    // Create some sample likes
    // User 0 likes posts 0, 2, 4
    // User 1 likes posts 1, 3, 5
    // etc.
    const likeAssignments = [
      [0, [0, 2, 4]], [1, [1, 3, 5]], [2, [0, 2, 6]],
      [3, [1, 3, 7]], [4, [0, 4, 6]], [5, [1, 5, 7]],
      [6, [0, 2, 4]], [7, [1, 3, 5]]
    ];

    for (const [userId, postIds] of likeAssignments) {
      const user = createdUsers[userId];
      for (const postId of postIds) {
        if (!user.likes.includes(postId)) {
          user.likes.push(postId);
        }
      }
      await user.save();
    }
    console.log('Like assignments created');

    // Create some sample comments
    const commentData = [
      { postIndex: 0, userIndex: 1, text: 'Beautiful capture! The colors are amazing.' },
      { postIndex: 0, userIndex: 3, text: 'Love this shot! Where was this taken?' },
      { postIndex: 1, userIndex: 0, text: 'Your art style is so unique!' },
      { postIndex: 2, userIndex: 4, text: 'I want to explore this city so badly!' },
      { postIndex: 3, userIndex: 6, text: 'So relaxing! Love the yoga pose.' },
      { postIndex: 4, userIndex: 0, text: 'Can you review this gadget soon?' },
      { postIndex: 5, userIndex: 2, text: 'That pasta looks incredible!' },
      { postIndex: 6, userIndex: 5, text: 'Review was very helpful, thanks!' },
      { postIndex: 7, userIndex: 1, text: 'Your fashion sense is on point!' },
      { postIndex: 8, userIndex: 3, text: 'Love the street style vibes!' }
    ];

    for (const comment of commentData) {
      const post = samplePosts[comment.postIndex];
      const user = createdUsers[comment.userIndex];
      const newComment = new Comment({
        post: post._id,
        user: user._id,
        text: comment.text
      });
      await newComment.save();
    }
    console.log(`${commentData.length} comments created`);

    // Create sample notifications
    const notificationData = [
      { recipient: 1, sender: 0, type: 'like', message: ' liked your post' },
      { recipient: 2, sender: 1, type: 'comment', message: ' commented on your post' },
      { recipient: 3, sender: 2, type: 'follow', message: ' started following you' },
      { recipient: 4, sender: 3, type: 'like', message: ' liked your post' },
      { recipient: 5, sender: 4, type: 'comment', message: ' commented on your post' }
    ];

    for (const notif of notificationData) {
      const notification = new Notification({
        recipient: notif.recipient,
        sender: notif.sender,
        type: notif.type,
        message: `${createdUsers[notif.sender].username}${notif.message}`,
      });
      await notification.save();
    }
    console.log(`${notificationData.length} notifications created`);

    // Update post comment counts
    const posts = await Post.find({});
    for (const post of posts) {
      const commentCount = await Comment.countDocuments({ post: post._id });
      post.commentsCount = commentCount;
      await post.save();
    }
    console.log('Post comment counts updated');

    console.log('\n✅ Database seeded successfully!');
    console.log('\nDemo login credentials:');
    sampleUsers.forEach((user, i) => {
      console.log(`${i + 1}. Username: ${user.username}, Email: ${user.email}, Password: ${user.password}`);
    });

    mongoose.disconnect();
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();