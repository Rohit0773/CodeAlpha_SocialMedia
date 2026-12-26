document.addEventListener('DOMContentLoaded', () => {
  // State
  let currentUser = null;
  let isLoggedIn = false;
  let allPosts = [];
  let notifications = [];

  // Initialize
  initApp();

  function initApp() {
    // Check if user is logged in (would normally check from backend)
    // For demo, check localStorage or just start with auth
    const storedUser = localStorage.getItem('vibely_user');
    if (storedUser) {
      currentUser = JSON.parse(storedUser);
      isLoggedIn = true;
      showSection('home');
      renderFeed();
    } else {
      showAuthOverlay();
    }

    // Event listeners
    setupEventListeners();
  }

  function setupEventListeners() {
    // Auth form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    document.getElementById('editProfileForm').addEventListener('submit', handleEditProfile);

    // Navigation
    document.getElementById('navHome').addEventListener('click', (e) => {
      e.preventDefault();
      showSection('home');
    });
    document.getElementById('navExplore').addEventListener('click', (e) => {
      e.preventDefault();
      showSection('explore');
    });
    document.getElementById('navNotifications').addEventListener('click', (e) => {
      e.preventDefault();
      showSection('notifications');
    });
    document.getElementById('navMessages').addEventListener('click', (e) => {
      e.preventDefault();
      showSection('messages');
    });
    document.getElementById('navBookmarks').addEventListener('click', (e) => {
      e.preventDefault();
      showSection('bookmarks');
    });
    document.getElementById('navProfile').addEventListener('click', (e) => {
      e.preventDefault();
      showSection('profile');
    });
    document.getElementById('navSettings').addEventListener('click', (e) => {
      e.preventDefault();
      showSection('settings');
    });

    // Mobile Navigation
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();

        const section = link.dataset.section;

        if (section) {
          showSection(section);
        }

        hideMenu();
      });
    });

    // Search
    document.getElementById('searchInput').addEventListener('keyup', (e) => {
      if (e.key === 'Enter') handleSearch(document.getElementById('searchInput').value);
    });
    document.getElementById('exploreSearch').addEventListener('keyup', (e) => {
      if (e.key === 'Enter') handleExploreSearch(document.getElementById('exploreSearch').value);
    });

    // Menu
    document.querySelector('.menu-btn').addEventListener('click', toggleMenu);
    document.querySelector('.sidebar-close').addEventListener('click', hideMenu);

    // Create post
    document.querySelector('.create-post-btn').addEventListener('click', createPost);
    document.querySelector('.post-action.publish').addEventListener('click', publishPost);

    // Like/unlike
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('like-btn') || e.target.parentClassList.contains('like-btn')) {
        likePost(e);
      }
      if (e.target.classList.contains('bookmark-btn') || e.target.parentClassList.contains('bookmark-btn')) {
        bookmarkPost(e);
      }
    });

    // Modal close
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', () => {
        const modal = btn.closest('.modal');
        modal.style.display = 'none';
      });
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal')) {
        e.target.style.display = 'none';
      }
    });
  }

  // Auth functions
  function showAuthOverlay() {
    document.getElementById('authOverlay').style.display = 'flex';
    document.querySelectorAll('.auth-tab')[0].classList.add('active');
    document.getElementById('loginTab').classList.add('active');
  }

  function hideAuthOverlay() {
    document.getElementById('authOverlay').style.display = 'none';
  }

  function showTab(tabName) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-content').forEach(c => c.classList.remove('active'));

    event.target.classList.add('active');
    document.getElementById(tabName + 'Tab').classList.add('active');
  }

  function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    // Demo: accept any credentials for demo users
    const validUsers = [
      { username: 'alex_rivera', password: 'password123', user: { id: 1, name: 'Alex Rivera', username: 'alex_rivera', profilePicture: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face' } },
      { username: 'sophie_chen', password: 'password123', user: { id: 2, name: 'Sophie Chen', username: 'sophie_chen', profilePicture: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop&crop=face' } },
      { username: 'marcus_j', password: 'password123', user: { id: 3, name: 'Marcus Johnson', username: 'marcus_j', profilePicture: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&h=150&fit=crop&crop=face' } },
      { username: 'emily_r', password: 'password123', user: { id: 4, name: 'Emily Rodriguez', username: 'emily_r', profilePicture: 'https://images.unsplash.com/photo-1544005313-94ddf0371f00?w=150&h=150&fit=crop&crop=face' } },
      { username: 'jordan_kim', password: 'password123', user: { id: 5, name: 'Jordan Kim', username: 'jordan_kim', profilePicture: 'https://images.unsplash.com/photo-1522071820081-009f0120f566?w=150&h=150&fit=crop&crop=face' } },
      { username: 'olivia_m', password: 'password123', user: { id: 6, name: 'Olivia Martinez', username: 'olivia_m', profilePicture: 'https://images.unsplash.com/photo-1527841947671-3e91b3f71198?w=150&h=150&fit=crop&crop=face' } },
      { username: 'liam_t', password: 'password123', user: { id: 7, name: 'Liam Thompson', username: 'liam_t', profilePicture: 'https://images.unsplash.com/photo-1500648767791-002dd01ab7f9?w=150&h=150&fit=crop&crop=face' } },
      { username: 'ava_w', password: 'password123', user: { id: 8, name: 'Ava Williams', username: 'ava_w', profilePicture: 'https://images.unsplash.com/photo-1488426862026dfed115239?w=150&h=150&fit=crop&crop=face' } }
    ];

    const user = validUsers.find(u => u.username === username && u.password === password);

    if (user) {
      currentUser = user.user;
      isLoggedIn = true;
      localStorage.setItem('vibely_user', JSON.stringify(currentUser));
      hideAuthOverlay();
      showSection('home');
      renderFeed();
      showToast('Logged in successfully!', 'success');
    } else {
      showToast('Invalid credentials', 'error');
    }
  }

  function handleRegister(e) {
    e.preventDefault();
    const fullname = document.getElementById('registerFullname').value;
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const profilePicture = document.getElementById('registerProfilePicture').value;

    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    // Demo: just save user and login
    currentUser = {
      id: Math.random().toString(36).substr(2, 9),
      name: fullname,
      username: username,
      email: email,
      profilePicture: profilePicture || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face'
    };
    isLoggedIn = true;
    localStorage.setItem('vibely_user', JSON.stringify(currentUser));
    hideAuthOverlay();
    showSection('home');
    renderFeed();
    showToast('Account created successfully!', 'success');
  }

  function handleEditProfile(e) {
    e.preventDefault();
    const bio = document.getElementById('editBio').value;
    const location = document.getElementById('editLocation').value;
    const website = document.getElementById('editWebsite').value;

    if (currentUser) {
      currentUser.bio = bio;
      currentUser.location = location;
      currentUser.website = website;
      localStorage.setItem('vibely_user', JSON.stringify(currentUser));
      renderProfile();
      closeEditProfile();
      showToast('Profile updated successfully!', 'success');
    }
  }

  // Navigation
  function showSection(section) {
    // Hide all sections
    document.querySelectorAll('main > div').forEach(el => el.style.display = 'none');
    document.querySelectorAll('nav a, .mobile-nav-link').forEach(el => el.classList.remove('active'));

    // Show selected section
    const sectionMap = {
      'home': 'feed',
      'explore': 'explore-page',
      'notifications': 'notifications-page',
      'messages': 'feed', // Using feed for messages demo
      'bookmarks': 'bookmarks-page',
      'profile': 'profile-page'
    };

    const targetSection = sectionMap[section] || 'feed';
    document.getElementById(targetSection).style.display = 'block';

    // Update active nav
    const navLink = document.querySelector(`a[onclick*="${section}"]`) ||
      document.querySelector(`.mobile-nav-link[onclick*="${section}"]`);
    if (navLink) navLink.classList.add('active');

    // Update mobile nav
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('onclick').includes(section));
    });
  }

  function toggleMenu() {
    document.querySelector('.main-nav').classList.toggle('active');
    document.querySelector('.sidebar-left').classList.toggle('active');
  }

  function hideMenu() {
    document.querySelector('.main-nav').classList.remove('active');
    document.querySelector('.sidebar-left').classList.remove('active');
  }

  // Post functions
  function createPost() {
    document.querySelector('.create-post').style.display = 'block';
    document.querySelector('.page-header').classList.add('shifted');
  }

  function publishPost() {
    const caption = document.getElementById('postCaption').value;
    const imageFile = document.getElementById('postImage').files[0];

    // Create post object
    const post = {
      id: Date.now(),
      user: currentUser,
      caption: caption,
      image: imageFile ? URL.createObjectURL(imageFile) : 'https://images.unsplash.com/photo-1581091013453-5d97d12f5f3d?w=800&h=800&fit=crop',
      likes: [],
      comments: [],
      bookmarked: false,
      createdAt: new Date()
    };

    allPosts.unshift(post);
    renderFeed();

    // Create notification for followers (demo)
    if (currentUser && allPosts.length <= allPosts.filter(p => p.user.id === currentUser.id).length) {
      // Show notification toast
    }

    // Reset form
    document.getElementById('postCaption').value = '';
    document.getElementById('postImage').value = '';
    document.querySelector('.create-post').style.display = 'none';
    document.querySelector('.page-header').classList.remove('shifted');
    showToast('Post shared!', 'success');
  }

  function likePost(e) {
    const likeBtn = e.target.classList.contains('like-btn') ? e.target : e.target.parentElement;
    const postCard = likeBtn.closest('.post-card');
    const postIndex = Array.from(document.querySelectorAll('.post-card')).indexOf(postCard);

    if (!currentUser) return;

    const post = allPosts[postIndex];
    const alreadyLiked = post.likes.some(like => like.user?.id === currentUser.id);

    if (alreadyLiked) {
      // Unlike
      post.likes = post.likes.filter(like => like.user?.id !== currentUser.id);
      likeBtn.innerHTML = '<i class="fa fa-heart"></i>';
      likeBtn.classList.remove('liked');
    } else {
      // Like
      post.likes.push({ user: currentUser });
      likeBtn.innerHTML = '<i class="fa fa-heart like-filled"></i>';
      likeBtn.classList.add('liked');

      // Create notification
      showToast('Post liked!', 'success');
    }

    renderFeed();
  }

  function bookmarkPost(e) {
    const bookmarkBtn = e.target.classList.contains('bookmark-btn') ? e.target : e.target.parentElement;
    const postCard = bookmarkBtn.closest('.post-card');
    const postIndex = Array.from(document.querySelectorAll('.post-card')).indexOf(postCard);

    if (!currentUser) return;

    const post = allPosts[postIndex];
    post.bookmarked = !post.bookmarked;

    if (post.bookmarked) {
      bookmarkBtn.innerHTML = '<i class="fa fa-bookmark bookmarked"></i>';
    } else {
      bookmarkBtn.innerHTML = '<i class="fa fa-bookmark"></i>';
    }

    renderFeed();
    showToast(`Post ${post.bookmarked ? 'bookmarked' : 'removed from bookmarks'}`, 'success');
  }

  function sharePost() {
    if (!currentUser) return;

    const postUrl = window.location.origin + window.location.pathname + '?post=' + Date.now();

    if (navigator.share) {
      navigator.share({
        title: 'Vibely Post',
        text: 'Check out this post on Vibely!',
        url: postUrl
      }).then(() => {
        showToast('Shared successfully!', 'success');
      }).catch((error) => {
        // Fallback to copy
        navigator.clipboard.writeText(postUrl).then(() => {
          showToast('Link copied to clipboard!', 'success');
        });
      });
    } else {
      navigator.clipboard.writeText(postUrl).then(() => {
        showToast('Link copied to clipboard!', 'success');
      });
    }
  }

  function commentPost() {
    // Demo - just show toast
    showToast('Comment added!', 'success');
  }

  // Render functions
  function renderFeed() {
    const container = document.getElementById('feedContainer');
    if (!container) return;

    container.innerHTML = '';

    allPosts.forEach((post, index) => {
      const postCard = document.createElement('div');
      postCard.className = 'post-card';
      postCard.innerHTML = `
        <div class="post-image" style="background: var(--light-purple);">
          <img src="${post.image}" alt="${post.caption || 'Post'}">
        </div>
        <div class="post-info">
          <div class="post-meta">
            <div class="post-author">
              <img src="${post.user.profilePicture}" alt="${post.user.name}">
              <span>${post.user.username}</span>
            </div>
            <span>${formatDate(post.createdAt)}</span>
          </div>
          <h3 class="post-caption">${post.caption || 'No caption'}</h3>
          ${post.image ? '<div class="post-image-small" style="background: var(--light-purple); margin: 8px 0;"><img src="' + post.image + '" alt=""></div>' : ''}
          <div class="post-actions" style="justify-content: space-between;">
            <button class="action-btn like-btn" onclick="likePost(event)" style="flex: 1;">
              <i class="fa fa-heart${post.likes.some(l => l.user?.id === currentUser.id) ? ' like-filled' : ''}"></i>
              <span style="margin: 0 4px;">${post.likes.filter(l => l.user?.id === currentUser.id).length + post.likes.length}</span>
            </button>
            <button class="action-btn comment-btn" onclick="commentPost()">${post.comments.length}+ Comments</button>
            <button class="action-btn share-btn" onclick="sharePost()">Share</button>
            <button class="action-btn bookmark-btn" onclick="bookmarkPost(event)" style="flex: 1;">
              <i class="fa fa-bookmark${post.bookmarked ? ' bookmarked' : ''}"></i>
            </button>
          </div>
        </div>
      `;
      container.appendChild(postCard);
    });

    // Update post count
    const postCountEl = document.getElementById('postCount');
    if (postCountEl) {
      postCountEl.textContent = `${allPosts.length} posts`;
    }
  }

  function renderProfile() {
    if (!currentUser) return;

    // Update profile info
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileUsername').textContent = '@' + currentUser.username;
    document.getElementById('profilePic').src = currentUser.profilePicture;

    // Render posts
    const userPosts = allPosts.filter(p => p.user.id === currentUser.id);
    document.getElementById('postCountStat').textContent = userPosts.length;

    // Render follow counts (demo)
    document.getElementById('followerCount').textContent = Math.floor(Math.random() * 1000) + 100;
    document.getElementById('followingCount').textContent = Math.floor(Math.random() * 500) + 50;

    // Render post grid
    const container = document.getElementById('profileContent');
    if (container) {
      container.innerHTML = '';
      userPosts.slice(0, 6).forEach(post => {
        const postEl = document.createElement('div');
        postEl.className = 'post-card-small';
        postEl.innerHTML = `
          <img src="${post.image}" alt="${post.caption}">
          <div class="post-info">
            <p class="post-caption-small">${post.caption ? post.caption.split(' ').slice(0, 3).join(' ') + '...' : ''}</p>
          </div>
        `;
        container.appendChild(postEl);
      });
    }
  }

  function editProfile() {
    if (!currentUser) return;

    document.getElementById('editBio').value = currentUser.bio || '';
    document.getElementById('editLocation').value = currentUser.location || '';
    document.getElementById('editWebsite').value = currentUser.website || '';

    document.getElementById('editProfileModal').style.display = 'block';
  }

  function closeEditProfile() {
    document.getElementById('editProfileModal').style.display = 'none';
  }

  // Search functions
  function handleSearch(query) {
    // Demo search - just show alert
    showToast(`Searching for: ${query}`, 'info');
  }

  function handleExploreSearch(query) {
    // Demo search - just show alert
    showToast(`Explore search: ${query}`, 'info');
  }

  // Toast
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <i class="fa ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'} toast-icon></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('show');
    }, 100);

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => container.removeChild(toast), 300);
    }, 3000);
  }

  // Helper
  function formatDate(date) {
    const now = new Date();
    const diff = now - date;
    const minute = 60 * 1000;
    const hour = 60 * minute;
    const day = 24 * hour;

    if (diff < minute) {
      return 'just now';
    } else if (diff < hour) {
      const minutes = Math.floor(diff / minute);
      return `${minutes} min ago`;
    } else if (diff < day) {
      const hours = Math.floor(diff / hour);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diff / day);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  }
});