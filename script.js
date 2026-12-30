// 图片点击放大 + 本地 UI 上传面板。学生一般不需要改这个文件。

/* ---------- 1. 作品图点击放大 ---------- */
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCap = document.getElementById('lightbox-cap');
const lightboxDesc = document.getElementById('lightbox-desc');
const lightboxKeywords = document.getElementById('lightbox-keywords');
const lightboxBehind = document.getElementById('lightboxBehind');
const lightboxBehindText = document.getElementById('lightboxBehindText');
const closeBtn = document.querySelector('.lightbox-close');

document.querySelectorAll('.lightbox-item').forEach((item) => {
  const img = item.querySelector('img');
  const cap = item.querySelector('figcaption');
  if (!img) return;

  item.addEventListener('click', () => {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    // 标题只取名称与副标题，排除「创作花絮」按钮的文字
    if (cap) {
      const name = cap.querySelector('span');
      const sub = cap.querySelector('small');
      lightboxCap.textContent = [name && name.textContent.trim(), sub && sub.textContent.trim()]
        .filter(Boolean).join(' ');
    } else {
      lightboxCap.textContent = '';
    }

    // 场景图：显示描述与关键词（写在卡片的 data-desc / data-keywords 上）
    const desc = item.dataset.desc;
    const keywords = item.dataset.keywords;
    if (desc) {
      lightboxDesc.textContent = desc;
      lightboxDesc.hidden = false;
    } else {
      lightboxDesc.hidden = true;
    }
    if (keywords) {
      lightboxKeywords.innerHTML = '';
      keywords.split('/').forEach((word) => {
        const tag = document.createElement('span');
        tag.textContent = word.trim();
        if (tag.textContent) lightboxKeywords.appendChild(tag);
      });
      lightboxKeywords.hidden = false;
    } else {
      lightboxKeywords.hidden = true;
    }

    // 创作花絮：卡片写了 data-behind，点开大图后直接显示内容
    if (lightboxBehind) {
      const behind = item.dataset.behind ? item.dataset.behind.trim() : '';
      if (behind) {
        lightboxBehindText.textContent = behind;
        lightboxBehind.removeAttribute('open'); // 每次打开都从收起状态开始
        lightboxBehind.hidden = false;
      } else {
        lightboxBehind.hidden = true;
      }
    }

    lightbox.hidden = false;
  });
});

function closeLightbox() {
  lightbox.hidden = true;
  lightboxImg.src = '';
  lightboxDesc.hidden = true;
  lightboxKeywords.hidden = true;
  if (lightboxBehind) lightboxBehind.hidden = true;
}

closeBtn.addEventListener('click', closeLightbox);
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (!lightbox.hidden) closeLightbox();
  if (!charModal.hidden) closeCharModal();
});

/* ---------- 1.6 角色详情：切图 + 信息按钮 ---------- */
const charModal = document.getElementById('charModal');
const charModalImg = document.getElementById('charModalImg');
const charImgLabel = document.getElementById('charImgLabel');
const charImgTabs = document.getElementById('charImgTabs');
const charInfoTabs = document.getElementById('charInfoTabs');
const charInfoBody = document.getElementById('charInfoBody');
const charColorStrip = document.getElementById('charColorStrip');
const charBehind = document.getElementById('charBehind');
const charBehindText = document.getElementById('charBehindText');

document.querySelectorAll('.char-card').forEach((card) => {
  card.addEventListener('click', () => {
    const nameEl = card.querySelector('figcaption span');
    const roleEl = card.querySelector('figcaption small');
    document.getElementById('charModalName').textContent = nameEl ? nameEl.textContent.trim() : '';
    document.getElementById('charModalRole').textContent = roleEl ? roleEl.textContent.trim() : '';

    // 创作花絮：卡片写了 data-behind，点开角色详情直接显示
    if (charBehind) {
      const behind = card.dataset.behind ? card.dataset.behind.trim() : '';
      if (behind) {
        charBehindText.textContent = behind;
        charBehind.removeAttribute('open'); // 每次打开都从收起状态开始
        charBehind.hidden = false;
      } else {
        charBehind.hidden = true;
      }
    }

    const data = card.querySelector('.char-detail-data');
    // <template> 的内容在 .content 里，不在普通 DOM 里，必须查 content
    const scope = data ? data.content : null;
    const images = scope ? [...scope.querySelectorAll('.char-image')] : [];
    // 信息按钮：性格等特点 + 材质与纹理 + 角色纹样 走同一套「文字 + 可选配图」渲染
    const fields = scope ? [...scope.querySelectorAll('.char-field, .char-material, .char-pattern')] : [];
    // 角色色卡单独渲染：一组带名称与色值的色块
    const colorCards = scope ? [...scope.querySelectorAll('.char-color-card')] : [];

    // 角色口号 slogan
    const sloganNode = scope ? scope.querySelector('.char-slogan') : null;
    const sloganEl = document.getElementById('charSlogan');
    if (sloganNode && sloganNode.textContent.trim()) {
      sloganEl.textContent = `“${sloganNode.textContent.trim()}”`;
      sloganEl.hidden = false;
    } else {
      sloganEl.hidden = true;
    }

    // 角色声音：点按钮播放，再点暂停
    const voiceNode = scope ? scope.querySelector('.char-voice') : null;
    const voiceSrc = voiceNode && voiceNode.dataset.src ? voiceNode.dataset.src.trim() : '';
    const voiceWrap = document.getElementById('charVoiceWrap');
    const voiceAudio = document.getElementById('charVoiceAudio');
    const voiceBtn = document.getElementById('charVoiceBtn');
    voiceAudio.pause();
    voiceBtn.textContent = '▶ 听角色的声音';
    if (voiceSrc) {
      voiceAudio.src = voiceSrc;
      voiceWrap.hidden = false;
    } else {
      voiceAudio.removeAttribute('src');
      voiceWrap.hidden = true;
    }

    // 图片切换按钮 + 主图
    charImgTabs.innerHTML = '';
    images.forEach((node, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = node.dataset.label || `图 ${index + 1}`;
      btn.addEventListener('click', () => showCharImage(node));
      charImgTabs.appendChild(btn);
    });
    if (images.length) showCharImage(images[0]);
    else {
      const img = card.querySelector('img');
      showCharImage({ dataset: { label: '角色形象', src: img ? img.src : '' } });
    }

    // 信息按钮（性格特点 / 角色背景 / 种族 / 宠物 / 技能 / 武器 / 服饰细节…）
    charInfoTabs.innerHTML = '';
    charInfoBody.textContent = '';
    fields.forEach((node) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = node.dataset.label || '细节';
      btn.addEventListener('click', () => {
        charInfoTabs.querySelectorAll('button').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        charInfoBody.innerHTML = '';
        const text = document.createElement('p');
        text.textContent = node.textContent.trim();
        charInfoBody.appendChild(text);
        // 可选：data-img 指向一张细节图，点按钮时显示在文字下方
        const imgSrc = node.dataset.img ? node.dataset.img.trim() : '';
        if (imgSrc) {
          const img = document.createElement('img');
          img.className = 'char-info-img';
          img.src = imgSrc;
          img.alt = node.dataset.label || '细节图';
          img.addEventListener('click', () => {
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
            lightboxCap.textContent = node.dataset.label || '';
            lightboxDesc.hidden = true;
            lightboxKeywords.hidden = true;
            lightbox.hidden = false;
          });
          charInfoBody.appendChild(img);
        }
      });
      charInfoTabs.appendChild(btn);
    });
    // 角色色卡：渲染到左侧立绘下方，打开详情即可看到，不用再点信息按钮
    charColorStrip.innerHTML = '';
    const swatches = colorCards.length
      ? [...colorCards[0].querySelectorAll('.char-color')]
      : [];
    if (swatches.length) {
      const title = document.createElement('p');
      title.className = 'char-color-strip-title';
      title.textContent = colorCards[0].dataset.label || '角色色卡';
      charColorStrip.appendChild(title);
      const grid = document.createElement('div');
      grid.className = 'char-color-grid';
      swatches.forEach((c) => {
        const item = document.createElement('div');
        item.className = 'char-color-item';
        const chip = document.createElement('span');
        chip.className = 'char-color-chip';
        chip.style.background = c.dataset.value || '#888';
        const label = document.createElement('span');
        label.className = 'char-color-name';
        label.textContent = c.dataset.name || '未命名';
        const val = document.createElement('small');
        val.className = 'char-color-value';
        val.textContent = c.dataset.value || '';
        item.appendChild(chip);
        item.appendChild(label);
        item.appendChild(val);
        grid.appendChild(item);
      });
      charColorStrip.appendChild(grid);
      charColorStrip.hidden = false;
    } else {
      charColorStrip.hidden = true;
    }

    if (fields.length) {
      charInfoTabs.querySelector('button').click();
      charInfoTabs.style.display = '';
    } else {
      charInfoTabs.style.display = 'none';
      charInfoBody.textContent = '这张卡片还没有填写角色信息，在 <template> 里加一个 char-field 即可。';
    }

    charModal.hidden = false;
  });
});

function showCharImage(node) {
  charModalImg.src = node.dataset.src || '';
  charModalImg.alt = node.dataset.label || '角色图片';
  charImgLabel.textContent = node.dataset.label || '';
  charImgTabs.querySelectorAll('button').forEach((b) => {
    b.classList.toggle('active', b.textContent.trim() === (node.dataset.label || ''));
  });
}

voiceBtn.addEventListener('click', () => {
  if (voiceAudio.paused) {
    voiceAudio.play().then(() => { voiceBtn.textContent = '❚❚ 暂停'; }).catch(() => {});
  } else {
    voiceAudio.pause();
    voiceBtn.textContent = '▶ 听角色的声音';
  }
});
voiceAudio.addEventListener('ended', () => { voiceBtn.textContent = '▶ 听角色的声音'; });

function closeCharModal() {
  charModal.hidden = true;
  charModalImg.src = '';
  if (charColorStrip) {
    charColorStrip.hidden = true;
    charColorStrip.innerHTML = '';
  }
  if (charBehind) charBehind.hidden = true;
  document.getElementById('charVoiceAudio').pause();
}

charModal.querySelector('.char-modal-close').addEventListener('click', closeCharModal);
charModal.addEventListener('click', (event) => {
  if (event.target === charModal) closeCharModal();
});

/* ---------- 1.5 标题头图：点 Banner 上的按钮直接换 ---------- */
document.querySelectorAll('.banner-replace').forEach((btn) => {
  btn.addEventListener('click', (event) => {
    // 头图按钮在创作花絮折叠卡片的 summary 里，点替换时不要顺带展开卡片
    if (btn.closest('summary')) {
      event.preventDefault();
      event.stopPropagation();
    }
    const id = btn.dataset.banner;
    const input = document.querySelector(`.banner-file[data-banner="${id}"]`);
    if (input) input.click();
  });
});

document.querySelectorAll('.banner-file').forEach((input) => {
  input.addEventListener('click', (event) => {
    if (input.closest('summary')) event.stopPropagation();
  });
  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('图片建议小于 2MB，避免浏览器存储不足。');
      return;
    }
    const id = input.dataset.banner;
    const reader = new FileReader();
    reader.onload = () => {
      applyTarget(id, reader.result);
      settings.images[id] = reader.result;
      saveSettings();
    };
    reader.readAsDataURL(file);
  });
});

/* ---------- 1.6 首屏背景：点「替换背景」直接换 ---------- */
const heroReplace = document.getElementById('heroReplace');
const heroFile = document.getElementById('heroFile');
if (heroReplace && heroFile) {
  heroReplace.addEventListener('click', () => heroFile.click());
  heroFile.addEventListener('change', () => {
    const file = heroFile.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('图片建议小于 2MB，避免浏览器存储不足。');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      applyTarget('hero', reader.result);
      settings.images.hero = reader.result;
      saveSettings();
    };
    reader.readAsDataURL(file);
  });
}

/* ---------- 2. 本地 UI 上传面板 ---------- */
const STORAGE_KEY = 'tide-portfolio-3';
const uiToggle = document.getElementById('uiToggle');
const uiPanel = document.getElementById('uiPanel');
const uiClose = document.getElementById('uiClose');
const uiReset = document.getElementById('uiReset');

let settings = { images: {}, colors: {} };

function applyTarget(target, value) {
  if (target === 'logo') {
    document.getElementById('siteLogo').src = value;
  } else if (target === 'hero') {
    const heroBg = document.getElementById('heroBg');
    // 叠一层半透明暗色，保证标题文字可读
    heroBg.style.backgroundImage = `linear-gradient(rgba(11,15,31,0.5), rgba(11,15,31,0.5)), url("${value}")`;
    heroBg.style.opacity = '1';
  } else {
    const banner = document.getElementById(target);
    const img = banner && banner.querySelector('img');
    if (img) img.src = value;
  }
}

function applyColor(name, value) {
  document.documentElement.style.setProperty(name, value);
  const input = document.querySelector(`[data-color="${name}"]`);
  if (input) input.value = value;
}

function saveSettings() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    alert('浏览器存储空间不足，建议换更小的图片。');
  }
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    settings = {
      images: saved.images || {},
      colors: saved.colors || {}
    };
    Object.entries(settings.images).forEach(([target, value]) => applyTarget(target, value));
    Object.entries(settings.colors).forEach(([name, value]) => applyColor(name, value));
  } catch (error) {
    settings = { images: {}, colors: {} };
  }
}

// 初始化颜色输入框的默认值
const goldInput = document.querySelector('[data-color="--gold"]');
if (goldInput) {
  goldInput.value = getComputedStyle(document.documentElement)
    .getPropertyValue('--gold').trim() || '#d8b46a';
}

uiToggle.addEventListener('click', () => {
  const willShow = uiPanel.hidden;
  uiPanel.hidden = !willShow;
  uiToggle.setAttribute('aria-expanded', String(willShow));
});

uiClose.addEventListener('click', () => {
  uiPanel.hidden = true;
  uiToggle.setAttribute('aria-expanded', 'false');
});

document.querySelectorAll('[data-target]').forEach((input) => {
  input.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('图片建议小于 2MB，避免浏览器存储不足。');
      return;
    }
    const target = input.dataset.target;
    const reader = new FileReader();
    reader.onload = () => {
      applyTarget(target, reader.result);
      settings.images[target] = reader.result;
      saveSettings();
    };
    reader.readAsDataURL(file);
  });
});

document.querySelectorAll('[data-color]').forEach((input) => {
  input.addEventListener('input', () => {
    const name = input.dataset.color;
    applyColor(name, input.value);
    settings.colors[name] = input.value;
    saveSettings();
  });
});

uiReset.addEventListener('click', () => {
  if (confirm('恢复默认？你上传的图片和配色会清除。')) {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  }
});

loadSettings();
