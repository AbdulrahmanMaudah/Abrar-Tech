// ======================================
// السكريبت الرئيسي لمركز أبرار التقني
// يحتوي على جميع الوظائف التفاعلية
// ======================================

// ===== الساعة الرقمية =====
function updateClock() {
    const now = new Date();

    // الوقت - نظام 12 ساعة
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    // تحويل إلى نظام 12 ساعة
    const ampm = hours >= 12 ? 'مساءً' : 'صباحاً';
    hours = hours % 12;
    hours = hours ? hours : 12; // الساعة 0 تصبح 12
    const hoursStr = String(hours).padStart(2, '0');

    const timeString = `${hoursStr}:${minutes}:${seconds} ${ampm}`;

    // التاريخ
    const days = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

    const dayName = days[now.getDay()];
    const day = now.getDate();
    const monthName = months[now.getMonth()];
    const year = now.getFullYear();
    const dateString = `${dayName}، ${day} ${monthName} ${year}`;

    // تحديث العناصر في الصفحة
    const timeElement = document.querySelector('.clock-time span');
    const dateElement = document.querySelector('.clock-date span');

    if (timeElement) timeElement.textContent = timeString;
    if (dateElement) dateElement.textContent = dateString;
}

// تشغيل الساعة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function () {
    updateClock();
    setInterval(updateClock, 1000); // تحديث كل ثانية
});

// ===== السلايدر =====
let currentSlide = 0;
let slideInterval;

function showSlide(index) {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');

    if (!slides.length) return;

    // إخفاء جميع الشرائح
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));

    // التعامل مع الحدود
    if (index >= slides.length) currentSlide = 0;
    if (index < 0) currentSlide = slides.length - 1;

    // إظهار الشريحة الحالية
    slides[currentSlide].classList.add('active');
    if (dots[currentSlide]) dots[currentSlide].classList.add('active');
}

function nextSlide() {
    currentSlide++;
    showSlide(currentSlide);
}

function prevSlide() {
    currentSlide--;
    showSlide(currentSlide);
}

function goToSlide(index) {
    currentSlide = index;
    showSlide(currentSlide);
}

// تشغيل السلايدر التلقائي
function startSlider() {
    slideInterval = setInterval(nextSlide, 5000); // كل 5 ثوان
}

function stopSlider() {
    clearInterval(slideInterval);
}

// تهيئة السلايدر عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', function () {
    showSlide(currentSlide);
    startSlider();

    // إيقاف التشغيل التلقائي عند التمرير
    const sliderContainer = document.querySelector('.slider-container');
    if (sliderContainer) {
        sliderContainer.addEventListener('mouseenter', stopSlider);
        sliderContainer.addEventListener('mouseleave', startSlider);
    }
});

// ===== قائمة الهاتف المحمول =====
function toggleMobileMenu() {
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        navMenu.classList.toggle('active');
    }
}

// ===== وظيفة البحث =====
function performSearch() {
    const searchInput = document.querySelector('.search-bar input');
    if (!searchInput) return;

    const searchTerm = searchInput.value.trim().toLowerCase();

    if (searchTerm === '') {
        const isEnglish = window.location.pathname.includes('-en.html');
        alert(isEnglish ? 'Please enter a search term' : 'الرجاء إدخال كلمة البحث');
        return;
    }

    // إبراز النتائج والنقل إليها
    const found = highlightText(searchTerm);

    if (found) {
        // التمرير إلى أول نتيجة تم العثور عليها
        const firstMatch = document.querySelector('.highlight');
        if (firstMatch) {
            firstMatch.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    } else {
        const isEnglish = window.location.pathname.includes('-en.html');
        alert(isEnglish ? `No results found for "${searchTerm}"` : `لم يتم العثور على "${searchTerm}" في الصفحة`);
    }
}

// إبراز نص البحث
function highlightText(searchTerm) {
    // إزالة التظليل السابق بشكل كامل
    const highlighted = document.querySelectorAll('.highlight-wrapper');
    highlighted.forEach(el => {
        el.outerHTML = el.textContent;
    });

    if (!searchTerm) return false;

    // إضافة تظليل جديد باستخدام TreeWalker لتجنب تخريب عناصر HTML
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    const body = document.body;
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null, false);

    let found = false;
    const nodesToReplace = [];

    while (walker.nextNode()) {
        const node = walker.currentNode;
        if (node.parentNode.tagName === 'SCRIPT' || node.parentNode.tagName === 'STYLE' || node.parentNode.tagName === 'MARK' || node.parentNode.classList.contains('highlight')) continue;

        if (node.nodeValue.toLowerCase().includes(searchTerm)) {
            nodesToReplace.push(node);
            found = true;
        }
    }

    nodesToReplace.forEach(node => {
        const parent = node.parentNode;
        if (!parent) return;

        const content = node.nodeValue;
        const fragment = document.createDocumentFragment();
        let lastIndex = 0;

        content.replace(regex, (match, p1, offset) => {
            // إضافة النص الذي يسبق التطابق
            fragment.appendChild(document.createTextNode(content.substring(lastIndex, offset)));

            // إضافة عنصر التظليل
            const span = document.createElement('mark');
            span.className = 'highlight';
            span.textContent = match;

            // إضافة wrapper لسهولة الإزالة لاحقاً
            const wrapper = document.createElement('span');
            wrapper.className = 'highlight-wrapper';
            wrapper.appendChild(span);

            fragment.appendChild(wrapper);
            lastIndex = offset + match.length;
            return match;
        });

        // إضافة بقية النص
        fragment.appendChild(document.createTextNode(content.substring(lastIndex)));
        parent.replaceChild(fragment, node);
    });

    return found;
}

// التعامل مع Enter في حقل البحث
document.addEventListener('DOMContentLoaded', function () {
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        searchInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
});

// ===== النسخ الاحتياطي =====
async function createBackup() {
    // إظهار رسالة بدء النسخ الاحتياطي
    const originalText = document.querySelector('.backup-btn').innerHTML;
    document.querySelector('.backup-btn').innerHTML = '<i class="fas fa-spinner fa-spin"></i>';

    try {
        // إنشاء ملف ZIP باستخدام JSZip
        const zip = new JSZip();

        // إضافة الملفات إلى ZIP
        const files = [
            'index.html',
            'about.html',
            'services.html',
            'contact.html',
            'login.html',
            'assets/css/style.css',
            'assets/js/script.js'
        ];

        // جلب محتوى كل ملف
        for (const file of files) {
            try {
                const response = await fetch(file);
                const content = await response.text();
                zip.file(file, content);
            } catch (error) {
                console.log(`تعذر جلب الملف: ${file}`);
            }
        }

        // إضافة ملف قاعدة البيانات الوهمي
        const dbBackup = {
            database: 'abrar_tech',
            timestamp: new Date().toISOString(),
            tables: ['users', 'courses', 'enrollments'],
            note: 'نسخة احتياطية من قاعدة البيانات'
        };
        zip.file('database_backup.json', JSON.stringify(dbBackup, null, 2));

        // إنشاء ملف README
        const readme = `
نسخة احتياطية لموقع مركز أبرار التقني
========================================

تاريخ النسخ: ${new Date().toLocaleString('ar-EG')}

المحتويات:
- جميع ملفات HTML
- ملفات CSS و JavaScript
- نسخة احتياطية من قاعدة البيانات

تصميم: عبدالرحمن معوضه
`;
        zip.file('README.txt', readme);

        // إنشاء ملف ZIP
        const blob = await zip.generateAsync({ type: 'blob' });

        // إنشاء رابط التنزيل
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
        const filename = `abrar-tech-backup-${timestamp}.zip`;

        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();

        // رسالة نجاح
        alert('تم إنشاء النسخة الاحتياطية بنجاح!\n\nاسم الملف: ' + filename);

    } catch (error) {
        console.error('خطأ في إنشاء النسخة الاحتياطية:', error);
        alert('حدث خطأ أثناء إنشاء النسخة الاحتياطية');
    } finally {
        // استعادة النص الأصلي للزر
        document.querySelector('.backup-btn').innerHTML = originalText;
    }
}

// ===== تفعيل الرابط النشط في القائمة =====
document.addEventListener('DOMContentLoaded', function () {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-menu a');

    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        }
    });
});

// ===== تأثيرات التمرير =====
document.addEventListener('DOMContentLoaded', function () {
    // إضافة تأثير الظهور عند التمرير
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function (entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('fade-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // مراقبة جميع البطاقات والأقسام
    const elements = document.querySelectorAll('.card, .section');
    elements.forEach(el => observer.observe(el));
});

// ===== التعامل مع النماذج =====
document.addEventListener('DOMContentLoaded', function () {
    // نموذج الاتصال
    const contactForm = document.querySelector('.contact-form form');
    if (contactForm) {
        contactForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;

            if (name && email && message) {
                alert(`شكراً ${name}!\n\nتم إرسال رسالتك بنجاح. سنتواصل معك قريباً على البريد الإلكتروني: ${email}`);
                contactForm.reset();
            }
        });
    }

    // نموذج تسجيل الدخول
    const loginForm = document.querySelector('.login-box form');
    if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;

            if (username && password) {
                alert(`مرحباً ${username}!\n\nجاري تسجيل الدخول...`);
                // هنا يمكن إضافة كود تسجيل الدخول الفعلي
            }
        });
    }
});

// ===== التوجيه للصفحة الرئيسية عند الضغط على الشعار =====
document.addEventListener('DOMContentLoaded', function () {
    const logoSection = document.querySelector('.logo-section');
    if (logoSection) {
        logoSection.addEventListener('click', function () {
            window.location.href = 'index.html';
        });
    }
});

// ===== تحميل مكتبة JSZip من CDN =====
(function () {
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    script.async = true;
    document.head.appendChild(script);
})();
// ===== تشغيل الفيديو تلقائياً =====
document.addEventListener('DOMContentLoaded', function () {
    const video = document.getElementById('heroVideo');
    if (video) {
        // محاولة التشغيل بالصوت أولاً
        let playPromise = video.play();

        if (playPromise !== undefined) {
            playPromise.then(_ => {
                // بدأ التشغيل بالصوت بنجاح
                console.log("Video started with audio");
            }).catch(error => {
                // فشل بسبب تقييد الصوت، سنقوم بكتمه ليبدأ تلقائياً
                console.log("Autoplay with audio blocked, playing muted...");
                video.muted = true;
                video.play();

                // إضافة مستمع لفك الكتم عند أول تفاعل
                document.addEventListener('mousedown', () => {
                    video.muted = false;
                }, { once: true });
            });
        }
    }
});
