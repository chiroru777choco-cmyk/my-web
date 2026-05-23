/**
 * NEXUS STRATEGY — main.js
 *
 * 機能：
 * 1. ヘッダー スクロール検知
 * 2. スクロール reveal アニメーション（Intersection Observer）
 * 3. 数字カウントアップアニメーション
 * 4. モバイルナビゲーション開閉
 * 5. スムーズスクロール（アンカーリンク）
 */

'use strict';

/* ============================================================
   1. ヘッダー スクロール検知
   スクロール量が閾値を超えたら .is-scrolled を付与し、
   CSS側で背景blur・border を表示させる
============================================================ */
const header = document.getElementById('site-header');

function handleHeaderScroll() {
  if (window.scrollY > 60) {
    header.classList.add('is-scrolled');
  } else {
    header.classList.remove('is-scrolled');
  }
}

window.addEventListener('scroll', handleHeaderScroll, { passive: true });
handleHeaderScroll(); // 初期実行（ページ途中でリロードされた場合の対応）


/* ============================================================
   2. Reveal アニメーション（Intersection Observer API）
   .reveal クラスを持つ要素がビューポートに入ったとき
   .is-visible を付与し、CSS の transition でフェードイン
============================================================ */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        // 一度表示したら監視を解除（パフォーマンス改善）
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.15,      // 要素の15%が見えたらトリガー
    rootMargin: '0px 0px -40px 0px',  // 下から40px手前でトリガー
  }
);

document.querySelectorAll('.reveal').forEach((el) => {
  revealObserver.observe(el);
});


/* ============================================================
   3. 数字カウントアップアニメーション
   [data-target] 属性に目標値を設定し、
   要素がビューポートに入った瞬間からカウントを開始する
============================================================ */
function animateCounter(el, target, duration = 1800) {
  const start = performance.now();

  function update(timestamp) {
    const elapsed = timestamp - start;
    const progress = Math.min(elapsed / duration, 1);

    // easeOutExpo イージング
    const eased = progress === 1
      ? 1
      : 1 - Math.pow(2, -10 * progress);

    el.textContent = Math.floor(eased * target);

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target; // 最終値を確定
    }
  }

  requestAnimationFrame(update);
}

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const target = parseInt(entry.target.dataset.target, 10);
        animateCounter(entry.target, target);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.5 }
);

document.querySelectorAll('[data-target]').forEach((el) => {
  counterObserver.observe(el);
});


/* ============================================================
   4. モバイルナビゲーション 開閉
   aria-expanded / aria-hidden を適切に切り替えることで
   スクリーンリーダーにも状態を伝える（アクセシビリティ対応）
============================================================ */
const navToggle = document.getElementById('nav-toggle');
const mobileNav = document.getElementById('mobile-nav');

navToggle.addEventListener('click', () => {
  const isOpen = navToggle.getAttribute('aria-expanded') === 'true';

  navToggle.setAttribute('aria-expanded', String(!isOpen));
  mobileNav.setAttribute('aria-hidden', String(isOpen));
  mobileNav.classList.toggle('is-open', !isOpen);
  navToggle.setAttribute('aria-label', isOpen ? 'メニューを開く' : 'メニューを閉じる');
});

// モバイルナビのリンクをクリックしたらナビを閉じる
document.querySelectorAll('.mobile-nav-link').forEach((link) => {
  link.addEventListener('click', () => {
    navToggle.setAttribute('aria-expanded', 'false');
    mobileNav.setAttribute('aria-hidden', 'true');
    mobileNav.classList.remove('is-open');
    navToggle.setAttribute('aria-label', 'メニューを開く');
  });
});

// ESC キーでナビを閉じる
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
    navToggle.setAttribute('aria-expanded', 'false');
    mobileNav.setAttribute('aria-hidden', 'true');
    mobileNav.classList.remove('is-open');
    navToggle.setAttribute('aria-label', 'メニューを開く');
    navToggle.focus(); // フォーカスをボタンに戻す
  }
});


/* ============================================================
   5. スムーズスクロール（アンカーリンク）
   CSS の scroll-behavior: smooth; だけでは
   ヘッダーの高さ分ずれてしまうため、JS で offset を調整
============================================================ */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const targetId = anchor.getAttribute('href');
    if (targetId === '#') return;

    const targetEl = document.querySelector(targetId);
    if (!targetEl) return;

    e.preventDefault();

    const headerHeight = header.offsetHeight;
    const targetTop = targetEl.getBoundingClientRect().top + window.scrollY - headerHeight;

    window.scrollTo({
      top: targetTop,
      behavior: 'smooth',
    });
  });
});
