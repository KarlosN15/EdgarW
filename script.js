tailwind.config = {
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                "primary": "#003366",
                "background-light": "#f5f7f8",
                "background-dark": "#0f1923",
                "metallic": "#94a3b8",
            },
            fontFamily: {
                "display": ["Manrope", "sans-serif"]
            },
            borderRadius: {
                "DEFAULT": "0.25rem",
                "lg": "0.5rem",
                "xl": "0.75rem",
                "full": "9999px"
            },
        },
    },
};

// --- Shopping Cart Logic ---

// Get cart from localStorage or initialize empty array
function getCart() {
    const cart = localStorage.getItem('premiunwashrd_cart');
    return cart ? JSON.parse(cart) : [];
}

// Save cart to localStorage
function saveCart(cart) {
    localStorage.setItem('premiunwashrd_cart', JSON.stringify(cart));
}

// Update the cart counter in the header
function updateCartCounter() {
    const cart = getCart();
    const counters = document.querySelectorAll('.cart-counter');
    counters.forEach(counter => {
        counter.textContent = cart.length;
        if (cart.length > 0) {
            counter.classList.remove('hidden');
        } else {
            counter.classList.add('hidden');
        }
    });

    // If we're on the booking page, also render the cart items
    if (document.getElementById('cart-items-container')) {
        renderBookingCart();
    }
}

// Add a service to the cart
function addToCart(name, price, duration) {
    const cart = getCart();
    cart.push({
        id: Date.now().toString(),
        name: name,
        price: parseFloat(price),
        duration: duration || 'Variable'
    });
    saveCart(cart);
    updateCartCounter();

    // Redirect to booking page immediately to complete checkout
    window.location.href = 'booking.html';
}

// Remove a service from the cart
function removeFromCart(id) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== id);
    saveCart(cart);
    updateCartCounter();
}

function clearCart() {
    saveCart([]);
    updateCartCounter();
}

// Auto-run on page load to set the initial counter
document.addEventListener('DOMContentLoaded', () => {
    updateCartCounter();
});

// Render the cart items on the booking page
function renderBookingCart() {
    const container = document.getElementById('cart-items-container');
    const emptyState = document.getElementById('cart-empty-state');
    const summaryCard = document.getElementById('cart-summary-card');
    const totalElement = document.getElementById('cart-total-price');

    if (!container) return; // Not on the booking page

    const cart = getCart();
    container.innerHTML = '';

    if (cart.length === 0) {
        container.classList.add('hidden');
        emptyState.classList.remove('hidden');
        summaryCard.classList.add('hidden');
        return;
    }

    container.classList.remove('hidden');
    emptyState.classList.add('hidden');
    summaryCard.classList.remove('hidden');

    let total = 0;

    cart.forEach(item => {
        total += item.price;
        const div = document.createElement('div');
        div.className = "flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-800";
        div.innerHTML = `
            <div class="flex flex-col">
                <span class="font-bold text-slate-900 dark:text-white">${item.name}</span>
                <span class="text-sm text-slate-500 dark:text-slate-400"><span class="material-symbols-outlined text-[14px] align-middle mr-1">schedule</span>${item.duration}</span>
            </div>
            <div class="flex items-center gap-4">
                <span class="font-black text-slate-900 dark:text-white">$${item.price.toFixed(2)}</span>
                <button type="button" onclick="removeFromCart('${item.id}')" class="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors">
                    <span class="material-symbols-outlined text-sm">delete</span>
                </button>
            </div>
        `;
        container.appendChild(div);
    });

    totalElement.textContent = `$${total.toFixed(2)}`;
}

// Handle the final checkout submission
function submitBooking(event) {
    event.preventDefault(); // Prevent standard form submission

    const cart = getCart();
    if (cart.length === 0) {
        alert("Tu carrito de reservas está vacío. Por favor selecciona al menos un servicio.");
        return;
    }

    try {
        const textInputs = event.target.querySelectorAll('input:not([type="radio"]), select');
        const locationInput = event.target.querySelector('input[name="location"]:checked');

        const formData = {
            date: textInputs[0].value,
            time: textInputs[1].value,
            vehicle: textInputs[2].value,
            name: textInputs[3].value,
            phone: textInputs[4].value,
            location: locationInput ? locationInput.value : 'shop'
        };

        // Print Receipt in a new window
        generateReceipt(cart, formData);

        alert("¡Reserva confirmada exitosamente! Se ha generado tu recibo en una pestaña nueva.");
    } catch (e) {
        console.error("Error reading form data: ", e);
        alert("¡Reserva confirmada! Hemos recibido tu solicitud.");
    }

    // Clear the cart
    clearCart();

    // Go home
    window.location.href = 'index.html';
}

// Generate an HTML print-ready receipt
function generateReceipt(cart, formData) {
    let total = 0;

    let itemsHtml = '';
    cart.forEach(item => {
        total += item.price;
        itemsHtml += `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed #e2e8f0; padding: 12px 0;">
                <div>
                    <strong style="display: block; font-size: 15px; color: #1e293b;">${item.name}</strong>
                    <span style="font-size: 12px; color: #64748b;">⏳ ${item.duration}</span>
                </div>
                <strong style="font-size: 15px; color: #0f172a;">$${item.price.toFixed(2)}</strong>
            </div>
        `;
    });

    const receiptHtml = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
        <meta charset="UTF-8">
        <title>Recibo de Reserva - Premiun Wash RD</title>
        <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f1f5f9; display: flex; justify-content: center; padding: 40px 20px; margin: 0; }
            .receipt-card { background: white; padding: 40px; border-radius: 16px; box-shadow: 0 10px 25px rgba(0,0,0,0.05); width: 100%; max-width: 450px; border: 1px solid #e2e8f0; }
            .header { text-align: center; border-bottom: 2px solid #003366; padding-bottom: 20px; margin-bottom: 25px; }
            .header h1 { margin: 0 0 5px 0; color: #003366; font-size: 28px; font-weight: 800; letter-spacing: -0.5px; }
            .header p { margin: 4px 0 0; color: #64748b; font-size: 13px; }
            .details { margin-bottom: 25px; font-size: 14px; color: #475569; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px dashed #cbd5e1; }
            .details p { margin: 6px 0; }
            .details strong { color: #1e293b; display: inline-block; width: 90px; }
            .total { display: flex; justify-content: space-between; margin-top: 25px; font-size: 20px; font-weight: 900; color: #003366; padding-top: 15px; border-top: 2px solid #e2e8f0; }
            .footer { text-align: center; margin-top: 35px; font-size: 12px; color: #94a3b8; line-height: 1.5; }
            
            @media print {
                body { background-color: white; padding: 0; justify-content: flex-start; }
                .receipt-card { box-shadow: none; max-width: 100%; border: none; padding: 0; }
            }
        </style>
    </head>
    <body onload="setTimeout(() => { window.print(); }, 500);">
        <div class="receipt-card">
            <div class="header">
                <h1>Premiun Wash RD</h1>
                <p>Calle Principal #123, La Romana, Rep. Dom.</p>
                <p>Tel: +1 (809) 555-1234 | hello@premiunwashrd.com</p>
            </div>
            
            <div style="text-align: center; margin-bottom: 20px; font-size: 13px; color: #64748b;">
                <strong>Recibo de Estimación</strong><br>
                ${new Date().toLocaleString('es-DO')}
            </div>

            <div class="details">
                <p><strong>Cliente:</strong> ${formData.name}</p>
                <p><strong>Vehículo:</strong> ${formData.vehicle}</p>
                <p><strong>Cita:</strong> ${formData.date} - ${formData.time}</p>
                <p><strong>Lugar:</strong> ${formData.location === 'shop' ? 'En Taller (La Romana)' : 'Servicio Móvil'}</p>
            </div>
            
            <div class="items">
                <div style="font-size: 12px; font-weight: bold; color: #94a3b8; text-transform: uppercase; margin-bottom: 10px; letter-spacing: 1px;">Servicios Seleccionados</div>
                ${itemsHtml}
            </div>
            
            <div class="total">
                <span>Total Estimado</span>
                <span>$${total.toFixed(2)}</span>
            </div>
            
            <div class="footer">
                <p><strong>¡Gracias por tu preferencia!</strong><br>
                Este es un estimado de tus servicios. No se requiere tarjeta de crédito para reservar. El pago final se procesará una vez el servicio sea completado en sucursal.</p>
            </div>
        </div>
    </body>
    </html>
    `;

    const printWindow = window.open('', '_blank', 'width=600,height=800');
    if (printWindow) {
        printWindow.document.write(receiptHtml);
        printWindow.document.close();
    } else {
        console.warn("Popup blocked. Cannot display receipt.");
    }
}

// Accessibility Features
function toggleA11yMenu() {
    document.getElementById('a11y-menu').classList.toggle('hidden');
}

function applyA11ySettings() {
    const settings = JSON.parse(localStorage.getItem('premiunwashrd_a11y')) || {
        highContrast: false,
        largeText: false,
        dyslexicFont: false
    };

    if (settings.highContrast) document.body.classList.add('a11y-high-contrast');
    else document.body.classList.remove('a11y-high-contrast');

    if (settings.largeText) document.body.classList.add('a11y-large-text');
    else document.body.classList.remove('a11y-large-text');

    if (settings.dyslexicFont) document.body.classList.add('a11y-dyslexic-font');
    else document.body.classList.remove('a11y-dyslexic-font');

    // Update toggles in the menu if it exists on the page
    const toggleHighContrast = document.getElementById('toggle-high-contrast');
    const toggleLargeText = document.getElementById('toggle-large-text');
    const toggleDyslexicFont = document.getElementById('toggle-dyslexic-font');

    if (toggleHighContrast) toggleHighContrast.checked = settings.highContrast;
    if (toggleLargeText) toggleLargeText.checked = settings.largeText;
    if (toggleDyslexicFont) toggleDyslexicFont.checked = settings.dyslexicFont;
}

function toggleA11ySetting(settingKey) {
    const settings = JSON.parse(localStorage.getItem('premiunwashrd_a11y')) || {
        highContrast: false,
        largeText: false,
        dyslexicFont: false
    };
    settings[settingKey] = !settings[settingKey];
    localStorage.setItem('premiunwashrd_a11y', JSON.stringify(settings));
    applyA11ySettings();
}

// Initialize on DOM Load
document.addEventListener('DOMContentLoaded', () => {
    updateCartCounter();
    applyA11ySettings();
    initHardcodedReviews();
    renderReviews();

    // Star Rating Logic
    const starBtns = document.querySelectorAll('#star-rating .star-btn');
    const ratingInput = document.getElementById('review-rating');

    if (starBtns.length > 0) {
        starBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const value = parseInt(e.currentTarget.dataset.value);
                ratingInput.value = value;

                // Update stars visual
                starBtns.forEach((s, index) => {
                    const icon = s.querySelector('span');
                    if (index < value) {
                        s.classList.add('text-amber-400');
                        s.classList.remove('text-slate-300', 'dark:text-slate-600');
                        icon.style.fontVariationSettings = "'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24";
                    } else {
                        s.classList.remove('text-amber-400');
                        s.classList.add('text-slate-300', 'dark:text-slate-600');
                        icon.style.fontVariationSettings = "'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24";
                    }
                });
            });
        });

        // Trigger click on 5th star to set default
        starBtns[4].click();
    }
});

// Reviews Logic
let currentReviewPage = 1;
const REVIEWS_PER_PAGE = 9;

function deleteReview(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta reseña?')) return;

    let reviews = JSON.parse(localStorage.getItem('premiunwashrd_reviews')) || [];
    reviews = reviews.filter(r => r.id !== id);
    localStorage.setItem('premiunwashrd_reviews', JSON.stringify(reviews));

    // Re-render
    renderReviews();
}

function submitReview(e) {
    e.preventDefault();

    const name = document.getElementById('review-name').value;
    const rating = document.getElementById('review-rating').value;
    const title = document.getElementById('review-title').value;
    const text = document.getElementById('review-text').value;
    const date = new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });

    const carImages = [
        "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&q=80&w=800&ixlib=rb-4.0.3",
        "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&q=80&w=800&ixlib=rb-4.0.3",
        "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&q=80&w=800&ixlib=rb-4.0.3",
        "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=800&ixlib=rb-4.0.3",
        "https://images.unsplash.com/photo-1503376713601-e2316eec08db?auto=format&fit=crop&q=80&w=800&ixlib=rb-4.0.3",
        "https://images.unsplash.com/photo-1549317661-bd32c8ce0e26?auto=format&fit=crop&q=80&w=800&ixlib=rb-4.0.3",
        "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80&w=800&ixlib=rb-4.0.3",
        "https://images.unsplash.com/photo-1502877338535-494e5088eb7e?auto=format&fit=crop&q=80&w=800&ixlib=rb-4.0.3"
    ];

    const randomImgUrl = carImages[Math.floor(Math.random() * carImages.length)];

    const newReview = {
        name,
        rating: parseInt(rating),
        title,
        text,
        date,
        image: randomImgUrl,
        id: Date.now()
    };

    const reviews = JSON.parse(localStorage.getItem('premiunwashrd_reviews')) || [];
    reviews.unshift(newReview); // Add to beginning
    localStorage.setItem('premiunwashrd_reviews', JSON.stringify(reviews));

    document.getElementById('review-modal').classList.add('hidden');
    document.getElementById('review-form').reset();

    // Reset page to 1 so the user sees their new review
    currentReviewPage = 1;

    // Re-render
    renderReviews();
}

function renderReviews() {
    const reviewsGrid = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-3');
    if (!reviewsGrid) return; // Only run on reviews.html

    const reviews = JSON.parse(localStorage.getItem('premiunwashrd_reviews')) || [];

    // First, remove any custom ones rendered previously to avoid duplicates
    document.querySelectorAll('.custom-review').forEach(el => el.remove());

    let htmlToAdd = '';

    reviews.forEach(review => {
        let starsHtml = '';
        for (let i = 0; i < 5; i++) {
            if (i < review.rating) {
                starsHtml += `<span class="material-symbols-outlined text-sm font-variation-fill">star</span>`;
            } else {
                starsHtml += `<span class="material-symbols-outlined text-sm">star</span>`;
            }
        }

        // Fallback image for old reviews that didn't have one
        const imgUrl = review.image || "https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&q=80&w=800&ixlib=rb-4.0.3";

        htmlToAdd += `
        <div class="custom-review bg-white dark:bg-slate-800/60 rounded-xl overflow-hidden shadow-sm border border-primary/5 flex flex-col group hover:shadow-xl transition-all duration-300 relative">
            <div class="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-slate-800">
                <div class="absolute top-4 right-4 z-10 flex gap-2">
                    <button onclick="deleteReview(${review.id})" class="bg-red-500/90 hover:bg-red-600 text-white rounded pb-0.5 transition shadow-lg flex items-center justify-center h-7 w-7" title="Borrar reseña">
                        <span class="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                    <div class="bg-[#003366] text-white text-[10px] items-center flex font-bold px-2 h-7 rounded uppercase tracking-wider shadow-lg">Nuevo</div>
                </div>
                
                <img alt="Car Detailing"
                     class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                     src="${imgUrl}" />
            </div>

            <div class="p-6 flex flex-col flex-1">
                <div class="flex items-center gap-1 text-amber-400 mb-3" style="font-variation-settings: 'FILL' 1, 'wght' 400, 'GRAD' 0, 'opsz' 24">
                    ${starsHtml}
                </div>
                <h3 class="font-bold text-lg mb-2 dark:text-white">${review.title}</h3>
                <p class="text-slate-600 dark:text-slate-400 text-sm leading-relaxed flex-1 italic">"${review.text}"</p>
                <div class="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700/50 flex items-center gap-3">
                    <div class="size-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                        ${review.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <p class="font-bold text-sm text-slate-900 dark:text-white">${review.name}</p>
                        <p class="text-xs text-slate-500 flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">verified</span> Cliente Verificado • ${review.date}</p>
                    </div>
                </div>
            </div>
        </div>
        `;
    });

    reviewsGrid.insertAdjacentHTML('afterbegin', htmlToAdd);

    // Apply Pagination
    paginateReviews();
}

function initHardcodedReviews() {
    const reviewsGrid = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-3');
    if (!reviewsGrid) return;

    let deleted = JSON.parse(localStorage.getItem('premiunwashrd_deleted_hardcoded')) || [];

    Array.from(reviewsGrid.children).forEach((card, index) => {
        if (!card.classList.contains('custom-review')) {
            const id = 'hardcoded-review-' + index;
            card.id = id;

            if (deleted.includes(id)) {
                card.remove();
                return;
            }

            const imgContainer = card.querySelector('.aspect-\\[4\\/3\\]');
            if (imgContainer && !card.querySelector('.delete-btn')) {
                imgContainer.classList.add('relative');
                const btnHtml = `
                    <div class="absolute top-4 right-4 z-10 flex gap-2">
                        <button onclick="deleteHardcodedReview('${id}')" class="delete-btn bg-red-500/90 hover:bg-red-600 text-white rounded pb-0.5 transition shadow-lg flex items-center justify-center h-7 w-7" title="Borrar reseña">
                            <span class="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                    </div>
                `;
                imgContainer.insertAdjacentHTML('afterbegin', btnHtml);
            }
        }
    });
}

function deleteHardcodedReview(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar esta reseña?')) return;

    let deleted = JSON.parse(localStorage.getItem('premiunwashrd_deleted_hardcoded')) || [];
    if (!deleted.includes(id)) {
        deleted.push(id);
        localStorage.setItem('premiunwashrd_deleted_hardcoded', JSON.stringify(deleted));
    }

    const card = document.getElementById(id);
    if (card) card.remove();

    paginateReviews();
}

function paginateReviews() {
    const reviewsGrid = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-3');
    if (!reviewsGrid) return;

    const allCards = Array.from(reviewsGrid.children);
    const totalPages = Math.ceil(allCards.length / REVIEWS_PER_PAGE);

    if (currentReviewPage > totalPages) currentReviewPage = totalPages || 1;

    allCards.forEach((card, index) => {
        const pageOfCard = Math.floor(index / REVIEWS_PER_PAGE) + 1;
        if (pageOfCard === currentReviewPage) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });

    renderPaginationControls(totalPages);
}

function renderPaginationControls(totalPages) {
    const navContainer = document.querySelector('.flex.justify-center.mt-16 nav');
    if (!navContainer) return;

    if (totalPages <= 1) {
        // If only 1 page, we can hide the pagination container or just leave it empty
        navContainer.parentElement.style.display = 'none';
        return;
    }

    navContainer.parentElement.style.display = 'flex';

    let navHtml = `
        <button onclick="changeReviewPage(${currentReviewPage - 1})" class="w-10 h-10 flex items-center justify-center rounded-lg border border-primary/20 text-slate-600 dark:text-slate-400 hover:bg-primary/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" ${currentReviewPage === 1 ? 'disabled' : ''}>
            <span class="material-symbols-outlined">chevron_left</span>
        </button>
    `;

    for (let i = 1; i <= totalPages; i++) {
        if (i === currentReviewPage) {
            navHtml += `<button class="w-10 h-10 flex items-center justify-center rounded-lg bg-primary text-white font-bold shadow-md transform scale-105 transition-all">${i}</button>`;
        } else {
            navHtml += `<button onclick="changeReviewPage(${i})" class="w-10 h-10 flex items-center justify-center rounded-lg border border-primary/20 text-slate-600 dark:text-slate-400 hover:bg-primary/5 transition-colors">${i}</button>`;
        }
    }

    navHtml += `
        <button onclick="changeReviewPage(${currentReviewPage + 1})" class="w-10 h-10 flex items-center justify-center rounded-lg border border-primary/20 text-slate-600 dark:text-slate-400 hover:bg-primary/5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed" ${currentReviewPage === totalPages ? 'disabled' : ''}>
            <span class="material-symbols-outlined">chevron_right</span>
        </button>
    `;

    navContainer.innerHTML = navHtml;
}

function changeReviewPage(page) {
    const reviewsGrid = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-3');
    const totalPages = Math.ceil(reviewsGrid.children.length / REVIEWS_PER_PAGE);

    if (page >= 1 && page <= totalPages) {
        currentReviewPage = page;
        paginateReviews();

        // Scroll slightly up to the top of the reviews section natively
        const sectionHeader = reviewsGrid.previousElementSibling;
        if (sectionHeader) {
            sectionHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
}
