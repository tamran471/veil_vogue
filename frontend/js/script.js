const THEME_STORAGE_KEY = 'theme';

document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM fully loaded and parsed.");

    // --- Navbar Dropdown Fix ---
    document.querySelectorAll('.dropdown-submenu > .dropdown-item.dropdown-toggle').forEach(function (element) {
        element.addEventListener('click', function (e) {
            if (window.innerWidth < 992) {
                e.stopPropagation();
                e.preventDefault();

                let parentSubmenu = this.parentElement;
                let submenu = this.nextElementSibling;

                parentSubmenu.classList.toggle('show');

                if (submenu.style.display === 'block') {
                    slideUp(submenu);
                } else {
                    slideDown(submenu);
                }

                this.setAttribute('aria-expanded', parentSubmenu.classList.contains('show'));
            }
        });
    });

    document.querySelectorAll('.navbar .dropdown').forEach(function (dropdown) {
        dropdown.addEventListener('hide.bs.dropdown', function () {
            this.querySelectorAll('.dropdown-submenu.show').forEach(function (submenuElement) {
                submenuElement.classList.remove('show');
                let toggle = submenuElement.querySelector('.dropdown-item.dropdown-toggle');
                if (toggle) {
                    toggle.setAttribute('aria-expanded', false);
                }
                let submenuUL = submenuElement.querySelector('.dropdown-menu');
                if (submenuUL && submenuUL.style.display === 'block' && window.innerWidth < 992) {
                    slideUp(submenuUL, 0);
                }
            });
        });
    });

    function slideUp(target, duration = 300) {
        target.style.transitionProperty = 'height, margin, padding';
        target.style.transitionDuration = duration + 'ms';
        target.style.boxSizing = 'border-box';
        target.style.height = target.offsetHeight + 'px';
        target.offsetHeight;
        target.style.overflow = 'hidden';
        target.style.height = 0;
        target.style.paddingTop = 0;
        target.style.paddingBottom = 0;
        target.style.marginTop = 0;
        target.style.marginBottom = 0;
        window.setTimeout(() => {
            target.style.display = 'none';
            target.style.removeProperty('height');
            target.style.removeProperty('padding-top');
            target.style.removeProperty('padding-bottom');
            target.style.removeProperty('margin-top');
            target.style.removeProperty('margin-bottom');
            target.style.removeProperty('overflow');
            target.style.removeProperty('transition-duration');
            target.style.removeProperty('transition-property');
        }, duration);
    }

    function slideDown(target, duration = 300) {
        target.style.removeProperty('display');
        let display = window.getComputedStyle(target).display;

        if (display === 'none')
            display = 'block';

        target.style.display = display;
        let height = target.offsetHeight;
        target.style.overflow = 'hidden';
        target.style.height = 0;
        target.style.paddingTop = 0;
        target.style.paddingBottom = 0;
        target.style.marginTop = 0;
        target.style.marginBottom = 0;
        target.offsetHeight;
        target.style.boxSizing = 'border-box';
        target.style.transitionProperty = "height, margin, padding";
        target.style.transitionDuration = duration + 'ms';
        target.style.height = height + 'px';
        target.style.removeProperty('padding-top');
        target.style.removeProperty('padding-bottom');
        target.style.removeProperty('margin-top');
        target.style.removeProperty('margin-bottom');
        window.setTimeout(() => {
            target.style.removeProperty('height');
            target.style.removeProperty('overflow');
            target.style.removeProperty('transition-duration');
            target.style.removeProperty('transition-property');
        }, duration);
    }


    // --- Hero Slideshow functionality ---
    const heroSlides = document.querySelectorAll('.hero-slide');
    let currentSlide = 0;

    function showSlide(index) {
        heroSlides.forEach((slide, i) => {
            slide.classList.remove('active');
            if (i === index) {
                slide.classList.add('active');
            }
        });
    }

    function nextSlide() {
        currentSlide = (currentSlide + 1) % heroSlides.length;
        showSlide(currentSlide);
    }

    if (heroSlides.length > 0) {
        showSlide(currentSlide);
        setInterval(nextSlide, 7000);
    }


    // --- Newsletter Modal Logic (Simplified - no localStorage for tracking) ---
    const newsletterModalElement = document.getElementById('newsletterModal');
    const newsletterModal = newsletterModalElement ? new bootstrap.Modal(newsletterModalElement) : null;

    if (newsletterModalElement && newsletterModal) {
        // Modal will always show after a delay if enabled, no 24-hour check without backend.
        // For a true "once per user" or "once per 24h" you'd need a backend to track user state.
        setTimeout(() => {
            newsletterModal.show();
        }, 1500);

        const newsletterForm = newsletterModalElement.querySelector('form');
        if (newsletterForm) {
            newsletterForm.addEventListener('submit', function (e) {
                e.preventDefault();
                const emailInput = newsletterForm.querySelector('input[type="email"]');
                if (emailInput && emailInput.value) {
                    console.log(`Newsletter subscribed with email: ${emailInput.value}`);
                    // --- BACKEND: Here you would send the email to your PHP backend for subscription ---
                    // Example: fetch('/api/subscribe.php', { method: 'POST', body: JSON.stringify({ email: emailInput.value }) })
                    //   .then(response => response.json())
                    //   .then(data => { /* handle response */ });
                    alert('Thank you for subscribing!');
                    newsletterModal.hide();
                    emailInput.value = ''; // Clear input after submission
                }
            });
        }

        const newsletterBrowseLink = newsletterModalElement.querySelector('.newsletter-browse-link');
        if (newsletterBrowseLink) {
            newsletterBrowseLink.addEventListener('click', (e) => {
                e.preventDefault();
                newsletterModal.hide();
            });
        }
    }


    // --- Spin Wheel Logic (Simplified - no localStorage for tracking) ---
    const wheelCanvas = document.getElementById('wheelCanvas');
    const spinWheelBtn = document.getElementById('spinWheelBtn');
    const spinResult = document.getElementById('spinResult');
    const wonPrizeSpan = document.getElementById('wonPrize');
    const spinWheelModalElement = document.getElementById('spinWheelModal');
    const spinWheelModal = spinWheelModalElement ? new bootstrap.Modal(spinWheelModalElement) : null;
    const searchForm = document.getElementById('searchForm');
    const searchInput = document.getElementById('searchInput');

    if (wheelCanvas && spinWheelBtn && spinResult && wonPrizeSpan && spinWheelModal) {
        const ctx = wheelCanvas.getContext('2d');

        const prizes = [
            { text: "10% OFF", color: "#FFD700" },
            { text: "Free Shipping", color: "#ADFF2F" },
            { text: "20% OFF", color: "#FFA07A" },
            { text: "Try Again", color: "#D3D3D3" },
            { text: "Free Gift", color: "#ADD8E6" },
            { text: "30% OFF", color: "#FF6347" }
        ];
        const numSegments = prizes.length;
        const arcSize = 2 * Math.PI / numSegments;
        const degreesPerSegment = 360 / numSegments;

        function drawWheel() {
            ctx.clearRect(0, 0, wheelCanvas.width, wheelCanvas.height);
            for (let i = 0; i < numSegments; i++) {
                const angle = i * arcSize;
                ctx.beginPath();
                ctx.arc(150, 150, 150, angle, angle + arcSize);
                ctx.lineTo(150, 150);
                ctx.closePath();
                ctx.fillStyle = prizes[i].color;
                ctx.fill();
                ctx.strokeStyle = "#fff";
                ctx.lineWidth = 2;
                ctx.stroke();

                ctx.save();
                ctx.translate(150, 150);
                ctx.rotate(angle + arcSize / 2 + Math.PI / 2);
                ctx.textAlign = "center";
                ctx.textBaseline = "middle";
                ctx.fillStyle = "#333";
                ctx.font = "bold 14px 'Raleway', sans-serif";
                ctx.fillText(prizes[i].text, 0, -110);
                ctx.restore();
            }
        }

        drawWheel();

        let rotation = 0;
        let isSpinning = false;
        let hasSpunThisSession = false; // New: simple session-based spin tracking

        function updateSpinButton() {
            if (hasSpunThisSession) {
                spinWheelBtn.disabled = true;
                spinWheelBtn.textContent = "Spun for this session";
                spinWheelBtn.classList.remove('btn-primary-custom');
                spinWheelBtn.classList.add('btn-secondary');
            } else {
                spinWheelBtn.disabled = false;
                spinWheelBtn.textContent = "SPIN NOW!";
                spinWheelBtn.classList.add('btn-primary-custom');
                spinWheelBtn.classList.remove('btn-secondary');
                spinResult.classList.add('d-none');
            }
        }

        spinWheelModalElement.addEventListener('show.bs.modal', updateSpinButton);

        spinWheelBtn.addEventListener('click', () => {
            if (isSpinning || hasSpunThisSession) return; // Prevent multiple spins

            isSpinning = true;
            spinWheelBtn.disabled = true;
            spinWheelBtn.textContent = "Spinning...";
            spinResult.classList.add('d-none');

            const targetPrizeIndex = Math.floor(Math.random() * numSegments);

            let targetSegmentCenterAngle = (270 - (targetPrizeIndex * degreesPerSegment) - (degreesPerSegment / 2) + 360) % 360;
            const randomOffsetWithinSegment = (Math.random() - 0.5) * (degreesPerSegment * 0.8);
            targetSegmentCenterAngle += randomOffsetWithinSegment;

            const minFullSpins = 5;
            const totalRotation = (minFullSpins * 360) + targetSegmentCenterAngle;

            rotation += totalRotation; // Accumulate rotation for continuous effect

            wheelCanvas.style.transition = 'transform 5s cubic-bezier(0.2, 0.9, 0.3, 1)';
            wheelCanvas.style.transform = `rotate(${rotation}deg)`;

            setTimeout(() => {
                isSpinning = false;
                hasSpunThisSession = true; // Mark as spun for this session
                wheelCanvas.style.transition = 'none';
                wheelCanvas.style.transform = `rotate(${rotation % 360}deg)`; // Reset transform to avoid large values

                wonPrizeSpan.textContent = prizes[targetPrizeIndex].text;
                spinResult.classList.remove('d-none');
                updateSpinButton();
                // --- BACKEND: Here you might send the won prize to PHP to associate with a user or generate a coupon code ---
                // Example: fetch('/api/spin_prize.php', { method: 'POST', body: JSON.stringify({ prize: prizes[targetPrizeIndex].text }) });

            }, 5000);
        });
        updateSpinButton(); // Initial button state on page load
    }


    // --- Global Products Array (This data should ideally come from your PHP backend) ---
    // You will replace this with a fetch request to your API later, e.g.:
    // fetch('/api/products.php')
    //   .then(response => response.json())
    //   .then(data => {
    //     products = data;
    //     filterAndSortProducts();
    //   });
    const products = [
        { id: 'P001', name: 'Classic Black Georgette Hijab', mainCategory: 'Hijabs', subCategory: 'Georgette', price: 850, image: 'images/products/IMG_2570.JPG', description: 'A versatile and elegant classic black georgette hijab, perfect for any occasion. Made from premium quality fabric.', colors: ['Black', 'White', 'Navy'], material: 'Georgette', stock: 50 },
        { id: 'P002', name: 'Embroidered Chiffon Hijab', mainCategory: 'Hijabs', subCategory: 'Chiffon', price: 1200, image: 'images/products/IMG_2571.JPG', description: 'Luxurious chiffon hijab with delicate embroidery, adding a touch of sophistication to your ensemble.', colors: ['Pink', 'Cream', 'Mint'], material: 'Chiffon', stock: 30 },
        { id: 'P003', name: 'Everyday Lawn Hijab', mainCategory: 'Hijabs', subCategory: 'Lawn', price: 700, image: 'images/products/IMG_2574.JPG', description: 'Comfortable and breathable lawn hijab, ideal for daily wear. Soft fabric that drapes beautifully.', colors: ['Blue', 'Green', 'Grey'], material: 'Lawn', stock: 60 },
        { id: 'P004', name: 'Crinkle Textured Hijab', mainCategory: 'Hijabs', subCategory: 'Crinkle', price: 950, image: 'images/products/IMG_2575.JPG', description: 'Unique crinkle textured hijab offering a stylish look with minimal effort. Available in a range of earthy tones.', colors: ['Maroon', 'Olive', 'Mustard'], material: 'Crinkle Viscose', stock: 45 },
        { id: 'P005', name: 'Premium Jersey Hijab', mainCategory: 'Hijabs', subCategory: 'Jersey', price: 1100, image: 'images/products/IMG_257.JPG', description: 'Soft and stretchy jersey hijab, provides excellent coverage and stays in place. A staple for every wardrobe.', colors: ['Black', 'Grey', 'Brown'], material: 'Jersey Knit', stock: 40 },
        { id: 'P006', name: 'Elegant Silk Abaya', mainCategory: 'Abayas', subCategory: 'Silk', price: 5500, image: 'images/abayas/silk-abaya-elegant.jpg', description: 'Flowing silk abaya with a luxurious feel, perfect for special occasions. Designed for grace and modesty.', colors: ['Navy', 'Burgundy'], material: 'Pure Silk', stock: 20 },
        { id: 'P007', name: 'Modern Georgette Abaya', mainCategory: 'Abayas', subCategory: 'Georgette', price: 4800, image: 'images/abayas/georgette-abaya-modern.jpg', description: 'Contemporary georgette abaya with a sleek design, offering comfort and style. Ideal for daily elegance.', colors: ['Black', 'Charcoal'], material: 'Georgette', stock: 25 },
        { id: 'P008', name: 'Printed Casual Abaya', mainCategory: 'Abayas', subCategory: 'Printed', price: 4200, image: 'images/abayas/printed-abaya-casual.jpg', description: 'Lightweight printed abaya for a casual yet chic look. Features unique patterns and a comfortable fit.', colors: ['Floral', 'Geometric'], material: 'Crepe', stock: 35 },
        { id: 'P009', name: 'Kaftan Style Abaya', mainCategory: 'Abayas', subCategory: 'Kaftan', price: 5000, image: 'images/abayas/kaftan-abaya.jpg', description: 'Relaxed fit kaftan abaya, offering maximum comfort and a stylish, loose silhouette. Perfect for modest fashion.', colors: ['Emerald', 'Beige'], material: 'Nida Fabric', stock: 18 },
        { id: 'P010', name: 'Embroidered Kaftan Abaya', mainCategory: 'Abayas', subCategory: 'Kaftan', price: 6000, image: 'images/abayas/embroidered-kaftan-abaya.jpg', description: 'Exquisitely embroidered kaftan abaya, blending traditional artistry with modern comfort. A statement piece.', colors: ['Black with Gold', 'Navy with Silver'], material: 'Nida Fabric', stock: 15 },
        { id: 'P011', name: 'Saudi Style Niqab', mainCategory: 'Niqabs', subCategory: 'Saudi', price: 650, image: 'images/niqabs/saudi-niqab.jpg', description: 'Traditional Saudi-style niqab providing full coverage, made from a soft and breathable fabric.', colors: ['Black'], material: 'Chiffon', stock: 40 },
        { id: 'P012', name: 'Half Niqab with Eye Slit', mainCategory: 'Niqabs', subCategory: 'Half', price: 500, image: 'images/niqabs/half-niqab.jpg', description: 'Comfortable half niqab designed for ease of wear, with a perfect eye slit for clear vision.', colors: ['Black', 'Dark Grey'], material: 'Crepe', stock: 55 },
        { id: 'P013', name: 'Volumizing Hair Scrunchie', mainCategory: 'Scrunchies', subCategory: 'Normal', price: 250, image: 'images/scrunchies/volumizing-scrunchie.jpg', description: 'Adds perfect volume under your hijab without tugging or discomfort. Made with soft fabric.', colors: ['Black', 'Brown', 'Cream'], material: 'Satin', stock: 100 },
        { id: 'P014', name: 'Large Silk Scrunchie', mainCategory: 'Scrunchies', subCategory: 'Large', price: 350, image: 'images/scrunchies/large-silk-scrunchie.jpg', description: 'Gentle on hair, prevents breakage, and adds a luxurious touch. Ideal for all hair types.', colors: ['Black', 'Pink', 'Gold'], material: 'Satin', stock: 80 },
        { id: 'P015', name: 'Dual Color Scrunchie Pack', mainCategory: 'Scrunchies', subCategory: 'Dual-Color', price: 450, image: 'images/scrunchies/dual-color-scrunchie.jpg', description: 'Two-tone scrunchie pack, offering versatility to match various outfits. Soft and durable.', colors: ['Black/White', 'Navy/Beige'], material: 'Cotton Blend', stock: 70 },
        { id: 'P016', name: 'Hijab Pin Set', mainCategory: 'Accessories', subCategory: 'Hijab Accessories', price: 400, image: 'images/accessories/hijab-pin-set.jpg', description: 'Elegant set of hijab pins, featuring various designs to secure your hijab in style. Strong and rust-resistant.', colors: ['Gold', 'Silver', 'Pearl'], material: 'Metal Alloy', stock: 60 },
        { id: 'P017', name: 'Under Scarf Cap', mainCategory: 'Accessories', subCategory: 'Hijab Accessories', price: 300, image: 'images/accessories/under-scarf-cap.jpg', description: 'Soft and breathable under scarf cap for maximum comfort and to keep your hijab in place all day.', colors: ['Black', 'White', 'Nude'], material: 'Cotton Lycra', stock: 90 },
        { id: 'P018', name: 'Embroidered Fancy Abaya', mainCategory: 'Abayas', subCategory: 'Fancy', price: 7500, image: 'images/abayas/fancy-abaya-embroidered.jpg', description: 'Exquisite fancy abaya with intricate embroidery, perfect for formal events and weddings.', colors: ['Royal Blue', 'Deep Maroon'], material: 'Premium Nida', stock: 12 },
        { id: 'P019', name: 'Simple Open Abaya', mainCategory: 'Abayas', subCategory: 'Open', price: 4000, image: 'images/abayas/open-abaya-simple.jpg', description: 'A stylish and versatile open abaya, designed for layering and modern modest fashion. Comfortable fit.', colors: ['Beige', 'Grey'], material: 'Linen Blend', stock: 28 },
        { id: 'P020', name: 'Luxury Silk Scarf', mainCategory: 'Accessories', subCategory: 'Hijab Accessories', price: 2500, image: 'images/accessories/luxury-silk-scarf.jpg', description: 'A high-quality silk scarf that can be styled as a hijab or an accessory, offering a smooth and soft feel.', colors: ['Cream', 'Dusty Rose', 'Olive'], material: 'Pure Silk', stock: 20 },
    ];


    // --- Shop Page Product Listing ---
    const productListings = document.getElementById('product-list');
    const categoryFilter = document.getElementById('categoryFilter');
    const sortOrder = document.getElementById('sortOrder');
    const loadingSpinner = document.getElementById('loading-spinner');

    function renderProducts(productsToRender) {
        if (productListings) {
            productListings.innerHTML = '';
            if (loadingSpinner) {
                loadingSpinner.classList.add('d-none');
            }

            if (productsToRender.length === 0) {
                productListings.innerHTML = '<div class="col-12 text-center py-5"><p class="lead">No products found matching your criteria.</p></div>';
                return;
            }

            productsToRender.forEach(product => {
                const productCard = `
                    <div class="col-sm-6 col-md-4 col-lg-3 mb-4">
                        <div class="card h-100 shadow-sm border-0 product-card">
                            <a href="product-detail.html?id=${product.id}">
                                <img src="${product.image}" class="card-img-top" alt="${product.name}">
                            </a>
                            <div class="card-body text-center">
                                <h5 class="card-title fw-bold">${product.name}</h5>
                                <p class="card-text text-muted">${product.mainCategory}</p>
                                <p class="card-text fs-5 fw-bold" style="color: var(--primary-color);">PKR ${product.price.toLocaleString()}</p>
                                <button class="btn btn-primary-custom btn-sm add-to-cart-btn" data-product-id="${product.id}">
                                    <i class="fas fa-shopping-cart me-2"></i> Add to Cart
                                </button>
                            </div>
                        </div>
                    </div>
                `;
                productListings.innerHTML += productCard;
            });
            attachAddToCartListeners(); // Re-attach listeners for dynamically added buttons
        }
    }


    function filterAndSortProducts() {
        let filteredProducts = [...products];

        const urlParams = new URLSearchParams(window.location.search);
        const urlSearchParam = urlParams.get('search');
        const currentSearchInputValue = searchInput ? searchInput.value.toLowerCase().trim() : '';
        const searchTerm = currentSearchInputValue || (urlSearchParam ? decodeURIComponent(urlSearchParam).toLowerCase().trim() : '');

        if (searchTerm) {
            filteredProducts = filteredProducts.filter(product =>
                product.name.toLowerCase().includes(searchTerm) ||
                product.description.toLowerCase().includes(searchTerm) ||
                product.mainCategory.toLowerCase().includes(searchTerm) ||
                product.subCategory.toLowerCase().includes(searchTerm)
            );
        }

        const selectedCategory = categoryFilter ? categoryFilter.value : 'all';
        if (selectedCategory !== 'all') {
            filteredProducts = filteredProducts.filter(product => product.mainCategory === selectedCategory);
        }

        const selectedSortOrder = sortOrder ? sortOrder.value : 'default';
        if (selectedSortOrder === 'price-asc') {
            filteredProducts.sort((a, b) => a.price - b.price);
        } else if (selectedSortOrder === 'price-desc') {
            filteredProducts.sort((a, b) => b.price - a.price);
        } else if (selectedSortOrder === 'name-asc') {
            filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
        } else if (selectedSortOrder === 'name-desc') {
            filteredProducts.sort((a, b) => b.name.localeCompare(a.name));
        }

        renderProducts(filteredProducts);
    }

    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterAndSortProducts);
    }
    if (sortOrder) {
        sortOrder.addEventListener('change', filterAndSortProducts);
    }

    if (searchForm) {
        searchForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const searchTerm = searchInput.value.trim();
            const currentPath = window.location.pathname;
            const shopPath = '/shop.html';
            // Adjust this if your project is in a subfolder, e.g., '/your-project-name/shop.html'
            // const subfolderShopPath = '/Veil-Vogue-Ecommerce/shop.html';

            if (!currentPath.endsWith(shopPath) /* && !currentPath.endsWith(subfolderShopPath) */) {
                // Redirect to shop.html with search parameter
                window.location.href = `shop.html?search=${encodeURIComponent(searchTerm)}`;
            } else {
                // Already on shop.html, just filter
                filterAndSortProducts();
            }
        });
    }


    if (productListings) { // This block runs only on shop.html
        const urlParams = new URLSearchParams(window.location.search);
        const categoryParam = urlParams.get('category');
        const searchParam = urlParams.get('search');

        if (searchInput && searchParam) {
            searchInput.value = decodeURIComponent(searchParam);
        }

        if (categoryParam && categoryFilter) {
            const mainCategoryExists = products.some(p => p.mainCategory.toLowerCase() === categoryParam.toLowerCase());
            if (mainCategoryExists) {
                categoryFilter.value = categoryParam.charAt(0).toUpperCase() + categoryParam.slice(1);
            } else {
                const matchingProduct = products.find(p => p.subCategory.toLowerCase() === categoryParam.toLowerCase());
                if (matchingProduct) {
                    categoryFilter.value = matchingProduct.mainCategory;
                } else {
                    categoryFilter.value = 'all';
                }
            }
        }
        filterAndSortProducts();
    }


    // --- Product Detail Page Logic (product-detail.html) ---
    const detailProductName = document.getElementById('detail-product-name');
    const detailProductCategory = document.getElementById('detail-product-category');
    const detailProductPrice = document.getElementById('detail-product-price');
    const detailProductDescription = document.getElementById('detail-product-description');
    const detailProductImages = document.getElementById('detail-product-images');
    const detailProductColors = document.getElementById('detail-product-colors');
    const detailProductMaterial = document.getElementById('detail-product-material');
    const productQuantityInput = document.getElementById('productQuantity');
    const decreaseQuantityBtn = document.getElementById('decreaseQuantityBtn');
    const increaseQuantityBtn = document.getElementById('increaseQuantityBtn');
    const relatedProductsContainer = document.getElementById('related-products');
    const addToCartBtnDetail = document.getElementById('addToCartBtn');

    function loadProductDetails() {
        if (!document.getElementById('product-detail-page-container')) return;

        const urlParams = new URLSearchParams(window.location.search);
        const productId = urlParams.get('id');

        if (!productId) {
            if (detailProductName) detailProductName.textContent = 'Product Not Found';
            if (detailProductDescription) detailProductDescription.textContent = 'The product ID is missing in the URL.';
            return;
        }

        const product = products.find(p => p.id === productId);

        if (product) {
            document.title = `Veil & Vogue - ${product.name}`;
            if (detailProductName) detailProductName.textContent = product.name;
            if (detailProductCategory) detailProductCategory.textContent = `Category: ${product.mainCategory} > ${product.subCategory}`;
            if (detailProductPrice) detailProductPrice.textContent = `PKR ${product.price.toLocaleString()}`;
            if (detailProductDescription) detailProductDescription.textContent = product.description;

            if (detailProductImages) {
                detailProductImages.innerHTML = '';
                const mainImageItem = `
                    <div class="carousel-item active">
                        <img src="${product.image}" class="d-block w-100" alt="${product.name}">
                    </div>
                `;
                detailProductImages.innerHTML = mainImageItem;
            }

            if (detailProductColors) {
                detailProductColors.innerHTML = `<span class="fw-bold me-2">Colors:</span>`;
                if (product.colors && product.colors.length > 0) {
                    product.colors.forEach(color => {
                        detailProductColors.innerHTML += `<span class="badge bg-secondary me-1">${color}</span>`;
                    });
                } else {
                    detailProductColors.innerHTML += `<span class="text-muted">N/A</span>`;
                }
            }

            if (detailProductMaterial) {
                detailProductMaterial.innerHTML = `<span class="fw-bold me-2">Material:</span> <span class="text-muted">${product.material || 'N/A'}</span>`;
            }

            // Set productId on the Add to Cart button
            if (addToCartBtnDetail) {
                addToCartBtnDetail.dataset.productId = product.id;
            }

            // --- Quantity control for product detail page ---
            if (productQuantityInput) {
                productQuantityInput.value = 1;

                if (decreaseQuantityBtn) {
                    decreaseQuantityBtn.onclick = () => {
                        let currentQuantity = parseInt(productQuantityInput.value);
                        if (currentQuantity > 1) {
                            productQuantityInput.value = currentQuantity - 1;
                        }
                    };
                }

                if (increaseQuantityBtn) {
                    increaseQuantityBtn.onclick = () => {
                        let currentQuantity = parseInt(productQuantityInput.value);
                        productQuantityInput.value = currentQuantity + 1;
                    };
                }

                productQuantityInput.onchange = () => {
                    let val = parseInt(productQuantityInput.value);
                    if (isNaN(val) || val < 1) {
                        productQuantityInput.value = 1;
                    }
                };
            }

            // --- Add to Cart button for product detail page ---
            if (addToCartBtnDetail) {
                // Ensure no duplicate listeners are added
                if (addToCartBtnDetail._currentDetailClickHandler) {
                    addToCartBtnDetail.removeEventListener('click', addToCartBtnDetail._currentDetailClickHandler);
                }

                const detailClickHandler = (event) => {
                    event.preventDefault();
                    let quantity = 1;
                    if (productQuantityInput) {
                        quantity = parseInt(productQuantityInput.value);
                        if (isNaN(quantity) || quantity < 1) quantity = 1;
                    }
                    console.log(`Adding ${quantity} of ${product.id} from detail page.`);
                    addToCart(product.id, quantity);
                };
                addToCartBtnDetail.addEventListener('click', detailClickHandler);
                addToCartBtnDetail._currentDetailClickHandler = detailClickHandler;
            }

            // Render related products
            renderRelatedProducts(product.mainCategory, product.id);

        } else {
            if (detailProductName) detailProductName.textContent = 'Product Not Found';
            if (detailProductCategory) detailProductCategory.textContent = '';
            if (detailProductPrice) detailProductPrice.textContent = '';
            if (detailProductDescription) detailProductDescription.textContent = 'The product you are looking for does not exist.';
            if (detailProductImages) detailProductImages.innerHTML = '<div class="carousel-item active"><img src="https://via.placeholder.com/600x600?text=Product+Not+Found" class="d-block w-100" alt="Product Not Found"></div>';
            if (productQuantityInput) productQuantityInput.closest('.mb-3').style.display = 'none';
            if (addToCartBtnDetail) addToCartBtnDetail.style.display = 'none';
        }
    }

    function renderRelatedProducts(mainCategory, currentProductId) {
        if (!relatedProductsContainer) return;

        const related = products.filter(p => p.mainCategory === mainCategory && p.id !== currentProductId).slice(0, 4);
        relatedProductsContainer.innerHTML = '';

        if (related.length === 0) {
            relatedProductsContainer.innerHTML = '<div class="col-12 text-center py-3 text-muted">No related products found in this category.</div>';
            return;
        }

        related.forEach(product => {
            const productCard = `
                <div class="col-6 col-md-3 mb-4">
                    <div class="card h-100 shadow-sm border-0 product-card">
                        <a href="product-detail.html?id=${product.id}">
                            <img src="${product.image}" class="card-img-top" alt="${product.name}">
                            </a>
                            <div class="card-body text-center">
                                <h6 class="card-title fw-bold">${product.name}</h6>
                                <p class="card-text fs-6 fw-bold" style="color: var(--primary-color);">PKR ${product.price.toLocaleString()}</p>
                                <button class="btn btn-primary-custom btn-sm add-to-cart-btn" data-product-id="${product.id}">
                                    <i class="fas fa-shopping-cart me-2"></i> Add to Cart
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                `;
            relatedProductsContainer.innerHTML += productCard;
        });
        attachAddToCartListeners(); // Re-attach listeners for related products
    }

    if (document.getElementById('product-detail-page-container')) {
        loadProductDetails();
    }


    // --- Shopping Cart Functionality (Start) ---
    // NOTE: For now, the cart is an in-memory array.
    // This data will NOT persist across page refreshes until you integrate a backend.
    // When backend is ready, replace these functions with API calls.
    let cart = []; // In-memory cart for current session

    const SHIPPING_COST = 250;
    const GIFT_WRAPPING_COST = 200;

    function getCart() {
        // --- BACKEND: This would involve fetching cart data from your PHP backend ---
        // Example: return fetch('/api/cart.php').then(res => res.json());
        return cart; // For now, return the in-memory cart
    }

    function saveCart(updatedCart) {
        // --- BACKEND: This would involve sending cart updates to your PHP backend ---
        // Example: fetch('/api/cart.php', { method: 'POST', body: JSON.stringify(updatedCart) });
        cart = updatedCart; // Update in-memory cart
        updateCartCount();
        if (document.getElementById('cart-page-container')) {
            renderCartPage(); // Re-render if on cart page
        }
    }

    function updateCartCount() {
        const cartItemCountSpan = document.getElementById('cart-item-count');
        if (cartItemCountSpan) {
            const currentCart = getCart(); // Get current in-memory cart
            const totalItems = currentCart.reduce((sum, item) => sum + item.quantity, 0);
            cartItemCountSpan.textContent = totalItems;
        }
    }

    function addToCart(productId, quantity = 1) {
        let currentCart = getCart(); // Get current in-memory cart
        const existingItemIndex = currentCart.findIndex(item => item.id === productId);

        const productToAdd = products.find(p => p.id === productId);

        if (!productToAdd) {
            console.error('Product not found for ID:', productId);
            return;
        }

        if (existingItemIndex > -1) {
            currentCart[existingItemIndex].quantity += quantity;
        } else {
            currentCart.push({
                id: productToAdd.id,
                name: productToAdd.name,
                image: productToAdd.image,
                price: productToAdd.price,
                quantity: quantity
            });
        }
        saveCart(currentCart); // Save updated in-memory cart
        console.log(`Product ${productToAdd.name} added to cart. Current cart:`, currentCart);

        alert(`${productToAdd.name} added to cart!`);
    }

    function renderCartPage() {
        const cartItemsContainer = document.getElementById('cart-items-container');
        const cartSummary = document.getElementById('cart-summary');
        const cartSubtotalSpan = document.getElementById('cart-subtotal');
        const cartShippingSpan = document.getElementById('cart-shipping');
        const cartTotalSpan = document.getElementById('cart-total');
        const cartEmptyState = document.getElementById('cart-empty-state');
        const cartContent = document.getElementById('cart-content');

        if (!cartItemsContainer) return;

        const currentCart = getCart(); // Use the in-memory cart
        cartItemsContainer.innerHTML = '';

        if (currentCart.length === 0) {
            if (cartEmptyState) cartEmptyState.classList.remove('d-none');
            if (cartContent) cartContent.classList.add('d-none');
            if (cartSummary) cartSummary.classList.add('d-none');
            if (cartSubtotalSpan) cartSubtotalSpan.textContent = 'PKR 0';
            if (cartShippingSpan) cartShippingSpan.textContent = 'PKR 0';
            if (cartTotalSpan) cartTotalSpan.textContent = 'PKR 0';
            return;
        } else {
            if (cartEmptyState) cartEmptyState.classList.add('d-none');
            if (cartContent) cartContent.classList.remove('d-none');
            if (cartSummary) cartSummary.classList.remove('d-none');
        }

        const table = document.createElement('table');
        table.classList.add('table', 'table-hover', 'align-middle');
        table.innerHTML = `
            <thead>
                <tr>
                    <th scope="col">Product</th>
                    <th scope="col">Price</th>
                    <th scope="col" class="text-center">Quantity</th>
                    <th scope="col" class="text-end">Total</th>
                    <th scope="col" class="text-end">Remove</th>
                </tr>
            </thead>
            <tbody id="cart-table-body">
            </tbody>
        `;
        cartItemsContainer.appendChild(table);
        const cartTableBody = document.getElementById('cart-table-body');

        currentCart.forEach(item => {
            const itemTotal = item.price * item.quantity;

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>
                    <div class="d-flex align-items-center">
                        <img src="${item.image}" alt="${item.name}" style="width: 70px; height: 70px; object-fit: cover;" class="rounded me-3">
                        <a href="product-detail.html?id=${item.id}" class="text-dark fw-bold text-decoration-none">${item.name}</a>
                    </div>
                </td>
                <td>PKR ${item.price.toLocaleString()}</td>
                <td>
                    <div class="d-flex justify-content-center align-items-center">
                        <button class="btn btn-sm btn-outline-secondary decrease-quantity" data-product-id="${item.id}">-</button>
                        <input type="number" class="form-control text-center mx-2 cart-quantity-input" value="${item.quantity}"
                            min="1" style="width: 60px;" data-product-id="${item.id}">
                        <button class="btn btn-sm btn-outline-secondary increase-quantity" data-product-id="${item.id}">+</button>
                    </div>
                </td>
                <td class="text-end fw-bold">PKR ${(itemTotal).toLocaleString()}</td>
                <td class="text-end">
                    <button class="delete-btn-custom remove-item-btn" data-product-id="${item.id}" title="Remove item">
                        <i class="fas fa-trash-alt"></i>
                    </button>
                </td>
            `;
            cartTableBody.appendChild(row);
        });

        updateCartSummary(); // Call this to calculate and display totals
    }

    function updateCartQuantity(productId, newQuantity) {
        let currentCart = getCart();
        const itemIndex = currentCart.findIndex(item => item.id === productId);

        if (itemIndex > -1) {
            newQuantity = parseInt(newQuantity);
            if (isNaN(newQuantity) || newQuantity < 1) newQuantity = 1;

            currentCart[itemIndex].quantity = newQuantity;
            saveCart(currentCart); // Save updated in-memory cart (triggers re-render)
            // No need to call renderCartPage here, saveCart already does it
        }
    }

    function removeFromCart(productId) {
        let currentCart = getCart();
        currentCart = currentCart.filter(item => item.id !== productId);
        saveCart(currentCart); // Save updated in-memory cart (triggers re-render)
        // No need to call renderCartPage here, saveCart already does it
    }


    // Gift Wrapping Toggle
    const giftWrappingCheckbox = document.getElementById('giftWrappingCheckbox');
    const giftMessageContainer = document.getElementById('giftMessageContainer');
    const giftWrappingCostElement = document.getElementById('cart-gift-wrapping'); // New element to show cost

    if (giftWrappingCheckbox && giftMessageContainer) {
        giftWrappingCheckbox.addEventListener('change', function () {
            if (this.checked) {
                giftMessageContainer.style.display = 'block';
            } else {
                giftMessageContainer.style.display = 'none';
            }
            updateCartSummary();
        });
    }


    // Coupon System
    const applyCouponBtn = document.getElementById('applyCouponBtn');
    const couponCodeInput = document.getElementById('couponCodeInput');
    const couponMessage = document.getElementById('couponMessage');

    const validCoupons = {
        'WELCOME10': 10,
        'FIRSTORDER': 15,
        'SAVE20': 20
    };

    let appliedCoupon = null; // In-memory applied coupon for current session

    if (applyCouponBtn && couponCodeInput) {
        applyCouponBtn.addEventListener('click', function () {
            const couponCode = couponCodeInput.value.trim().toUpperCase();

            if (validCoupons[couponCode]) {
                appliedCoupon = {
                    code: couponCode,
                    discount: validCoupons[couponCode]
                };
                couponMessage.textContent = `Coupon applied! ${appliedCoupon.discount}% discount.`;
                couponMessage.className = 'text-start small mb-3 text-success';
            } else {
                appliedCoupon = null;
                couponMessage.textContent = 'Invalid coupon code.';
                couponMessage.className = 'text-start small mb-3 text-danger';
            }
            updateCartSummary();
        });
    }


    // Payment Method Selection
    const paymentOptions = document.querySelectorAll('.payment-option');
    const selectedPaymentMethodDisplay = document.getElementById('selectedPaymentMethod'); // Renamed for clarity

    paymentOptions.forEach(option => {
        option.addEventListener('click', function () {
            paymentOptions.forEach(opt => opt.classList.remove('btn-primary-custom', 'active'));
            this.classList.add('btn-primary-custom', 'active');

            const method = this.dataset.method;
            const methodNames = {
                'cash': 'Cash on Delivery',
                'jazzcash': 'JazzCash',
                'easypaisa': 'EasyPaisa',
                'bank': 'Bank Transfer',
                'visa': 'Visa',
                'mastercard': 'Mastercard',
                'stripe': 'Stripe'
            };

            if (selectedPaymentMethodDisplay) {
                selectedPaymentMethodDisplay.textContent = `Selected: ${methodNames[method]}`;
            }
        });
    });


    function updateCartSummary() {
        const currentCart = getCart(); // Use in-memory cart
        const cartSubtotalSpan = document.getElementById('cart-subtotal');
        const cartShippingSpan = document.getElementById('cart-shipping');
        const cartTotalSpan = document.getElementById('cart-total');
        const giftWrappingCheckbox = document.getElementById('giftWrappingCheckbox');

        if (!cartSubtotalSpan || !cartTotalSpan) return;

        let subtotal = currentCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = SHIPPING_COST;

        let giftWrappingFee = 0;
        if (giftWrappingCheckbox && giftWrappingCheckbox.checked) {
            giftWrappingFee = GIFT_WRAPPING_COST;
        }

        let discountAmount = 0;
        if (appliedCoupon) {
            discountAmount = (subtotal * appliedCoupon.discount) / 100;
        }

        const total = subtotal + shipping + giftWrappingFee - discountAmount;

        cartSubtotalSpan.textContent = `PKR ${subtotal.toLocaleString()}`;
        if (cartShippingSpan) cartShippingSpan.textContent = `PKR ${shipping.toLocaleString()}`;
        cartTotalSpan.textContent = `PKR ${total.toLocaleString()}`;

        // Dynamic display of gift wrapping cost
        const summaryList = document.querySelector('#cart-summary .list-group');
        let giftWrappingItem = document.getElementById('cart-gift-wrapping-item');
        if (giftWrappingFee > 0) {
            if (!giftWrappingItem) {
                giftWrappingItem = document.createElement('li');
                giftWrappingItem.className = 'list-group-item d-flex justify-content-between align-items-center px-0';
                giftWrappingItem.id = 'cart-gift-wrapping-item';
                const shippingItem = document.querySelector('#cart-summary .list-group-item:nth-child(2)'); // Find shipping item
                if (shippingItem) {
                    summaryList.insertBefore(giftWrappingItem, shippingItem.nextSibling);
                } else {
                    summaryList.appendChild(giftWrappingItem); // Fallback if shipping isn't found
                }
            }
            giftWrappingItem.innerHTML = `
                Gift Wrapping
                <span class="fw-bold">PKR ${giftWrappingFee.toLocaleString()}</span>
            `;
        } else if (giftWrappingItem) {
            giftWrappingItem.remove(); // Remove if not checked
        }


        // Dynamic display of discount if applied
        let discountElement = document.getElementById('cart-discount');
        if (appliedCoupon && discountAmount > 0) {
            if (!discountElement) {
                discountElement = document.createElement('li');
                discountElement.className = 'list-group-item d-flex justify-content-between align-items-center px-0';
                discountElement.id = 'cart-discount';
                // Insert discount after subtotal and potential gift wrapping
                const subtotalItem = document.getElementById('cart-subtotal').closest('.list-group-item');
                let insertAfter = subtotalItem;
                if (giftWrappingItem) insertAfter = giftWrappingItem;

                if (insertAfter) {
                    summaryList.insertBefore(discountElement, insertAfter.nextSibling);
                } else {
                    summaryList.appendChild(discountElement);
                }
            }
            discountElement.innerHTML = `
                Discount (${appliedCoupon.code})
                <span class="fw-bold text-success">-PKR ${discountAmount.toLocaleString()}</span>
            `;
        } else if (discountElement) {
            discountElement.remove();
        }
    }


    // Customer Data Management (Removed localStorage for customerInfo)
    // This data will be validated and sent directly to the backend during checkout.
    function validateCustomerForm() {
        const form = document.getElementById('customerInfoForm');
        if (!form) return true; // No form, no validation needed

        const requiredFields = form.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!field.value.trim()) {
                isValid = false;
                field.classList.add('is-invalid');
            } else {
                field.classList.remove('is-invalid');
            }
        });

        return isValid;
    }


    // Checkout process function
    async function proceedToCheckout() { // Made async for potential future API calls
        // Validate customer form first
        if (!validateCustomerForm()) {
            alert('Please fill in all required shipping information.');
            return;
        }

        const currentCart = getCart(); // Use in-memory cart
        if (currentCart.length === 0) {
            alert('Your cart is empty!');
            return;
        }

        const selectedPayment = document.querySelector('.payment-option.active');
        if (!selectedPayment) {
            alert('Please select a payment method.');
            return;
        }

        // Gather customer information from the form
        const customerInfo = {
            fullName: document.getElementById('fullName') ? document.getElementById('fullName').value : '',
            phone: document.getElementById('phone') ? document.getElementById('phone').value : '',
            email: document.getElementById('email') ? document.getElementById('email').value : '',
            street: document.getElementById('street') ? document.getElementById('street').value : '',
            city: document.getElementById('city') ? document.getElementById('city').value : '',
            state: document.getElementById('state') ? document.getElementById('state').value : '',
            zipCode: document.getElementById('zipCode') ? document.getElementById('zipCode').value : '',
            country: document.getElementById('country') ? document.getElementById('country').value : 'Pakistan'
        };


        // Prepare order data with customer info
        const orderData = prepareOrderData(selectedPayment.dataset.method, customerInfo);

        // --- BACKEND: This is where you would send the `orderData` to your PHP backend ---
        // Example:
        // try {
        //     const response = await fetch('/api/process_order.php', {
        //         method: 'POST',
        //         headers: {
        //             'Content-Type': 'application/json',
        //         },
        //         body: JSON.stringify(orderData)
        //     });
        //     const result = await response.json();
        //
        //     if (response.ok) {
        //         console.log('Order processed successfully:', result);
        //         // Save order ID for confirmation page
        //         localStorage.setItem('lastOrderConfirmationId', result.orderId);
        //         // Clear the client-side cart after successful backend processing
        //         cart = []; // Clear in-memory cart
        //         updateCartCount();
        //         window.location.href = `order-confirmation.html?orderId=${result.orderId}`;
        //     } else {
        //         alert(`Order failed: ${result.message || 'Unknown error'}`);
        //         console.error('Order processing error:', result);
        //     }
        // } catch (error) {
        //     console.error('Network or server error during checkout:', error);
        //     alert('An error occurred during checkout. Please try again.');
        // }

        // --- For now, simulating success and clearing in-memory cart ---
        // Save order data to localStorage ONLY for confirmation page display (not for persistence)
        localStorage.setItem('lastOrder', JSON.stringify(orderData));
        // Clear in-memory cart
        cart = [];
        updateCartCount();
        // Redirect to confirmation page
        window.location.href = `order-confirmation.html?orderId=${orderData.orderId}`;
    }

    function prepareOrderData(paymentMethod, customerInfo) {
        const currentCart = getCart(); // Use in-memory cart
        const giftWrappingCheckbox = document.getElementById('giftWrappingCheckbox');
        const giftMessage = document.getElementById('giftMessage');

        const subtotal = currentCart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shipping = SHIPPING_COST;
        const giftWrapping = (giftWrappingCheckbox && giftWrappingCheckbox.checked) ? GIFT_WRAPPING_COST : 0;

        let discount = 0;
        if (appliedCoupon) {
            discount = (subtotal * appliedCoupon.discount) / 100;
        }

        const total = subtotal + shipping + giftWrapping - discount;

        return {
            orderId: 'VV-' + Date.now().toString().slice(-6), // Temporary client-side ID
            orderDate: new Date().toISOString(),
            items: currentCart,
            subtotal: subtotal,
            shipping: shipping,
            giftWrapping: giftWrapping,
            discount: discount,
            total: total,
            paymentMethod: paymentMethod,
            giftMessage: giftMessage ? giftMessage.value : null,
            shippingAddress: customerInfo // Add customer info here
        };
    }

    // Update checkout button event listener
    document.body.addEventListener('click', (e) => {
        if (e.target.closest('#checkoutBtn')) {
            proceedToCheckout();
        }
    });


    // Function to attach 'Add to Cart' listeners to buttons with class 'add-to-cart-btn'
    function attachAddToCartListeners() {
        document.querySelectorAll('.add-to-cart-btn').forEach(button => {
            if (button._currentAddToCartHandler) {
                button.removeEventListener('click', button._currentAddToCartHandler);
            }

            const handler = function (e) {
                e.preventDefault();
                const productId = this.dataset.productId;
                console.log(`Adding product ${productId} from general button.`);
                addToCart(productId, 1);
            };

            button.addEventListener('click', handler);
            button._currentAddToCartHandler = handler;
        });
    }

    // General event delegation for cart page modifications (quantity, remove)
    document.body.addEventListener('click', (e) => {
        if (e.target.closest('.remove-item-btn')) {
            const button = e.target.closest('.remove-item-btn');
            const productId = button.dataset.productId;
            removeFromCart(productId);
        }

        if (e.target.closest('.increase-quantity')) {
            const button = e.target.closest('.increase-quantity');
            const productId = button.dataset.productId;
            // Find the input relative to the button
            const quantityInput = button.previousElementSibling;
            updateCartQuantity(productId, parseInt(quantityInput.value) + 1);
        }

        if (e.target.closest('.decrease-quantity')) {
            const button = e.target.closest('.decrease-quantity');
            const productId = button.dataset.productId;
            // Find the input relative to the button
            const quantityInput = button.nextElementSibling;
            updateCartQuantity(productId, parseInt(quantityInput.value) - 1);
        }
    });

    document.body.addEventListener('change', (e) => {
        if (e.target.classList.contains('cart-quantity-input')) {
            const input = e.target;
            const productId = input.dataset.productId;
            updateCartQuantity(productId, input.value);
        }
    });

    updateCartCount(); // Initial cart count on page load

    if (document.getElementById('cart-page-container')) {
        renderCartPage();
    }
    // --- Shopping Cart Functionality (End) ---


    // --- Order Confirmation Page Logic ---
    const orderConfirmationContainer = document.getElementById('order-confirmation-container');
    if (orderConfirmationContainer) {
        const urlParams = new URLSearchParams(window.location.search);
        const orderId = urlParams.get('orderId');
        const lastOrder = JSON.parse(localStorage.getItem('lastOrder')); // Retrieve temporary order data

        if (orderId && lastOrder && lastOrder.orderId === orderId) {
            document.getElementById('confirmation-order-id').textContent = orderId;
            document.getElementById('confirmation-date').textContent = new Date(lastOrder.orderDate).toLocaleDateString();

            const confirmationItems = document.getElementById('confirmation-items');
            confirmationItems.innerHTML = '';
            lastOrder.items.forEach(item => {
                confirmationItems.innerHTML += `
                    <li class="list-group-item d-flex justify-content-between align-items-center">
                        <div>
                            <img src="${item.image}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: cover;" class="rounded me-2">
                            ${item.name} <small class="text-muted">x${item.quantity}</small>
                        </div>
                        <span class="fw-bold">PKR ${(item.price * item.quantity).toLocaleString()}</span>
                    </li>
                `;
            });

            document.getElementById('confirmation-subtotal').textContent = `PKR ${lastOrder.subtotal.toLocaleString()}`;
            document.getElementById('confirmation-shipping').textContent = `PKR ${lastOrder.shipping.toLocaleString()}`;

            let additionalCostsHtml = '';
            if (lastOrder.giftWrapping > 0) {
                additionalCostsHtml += `
                    <li class="list-group-item d-flex justify-content-between align-items-center">
                        Gift Wrapping
                        <span class="fw-bold">PKR ${lastOrder.giftWrapping.toLocaleString()}</span>
                    </li>
                `;
            }
            if (lastOrder.discount > 0 && lastOrder.appliedCoupon) {
                additionalCostsHtml += `
                    <li class="list-group-item d-flex justify-content-between align-items-center">
                        Discount (${lastOrder.appliedCoupon.code})
                        <span class="fw-bold text-success">-PKR ${lastOrder.discount.toLocaleString()}</span>
                    </li>
                `;
            }
            if (additionalCostsHtml) {
                const totalItem = document.getElementById('confirmation-total').parentElement;
                totalItem.insertAdjacentHTML('beforebegin', additionalCostsHtml);
            }


            document.getElementById('confirmation-total').textContent = `PKR ${lastOrder.total.toLocaleString()}`;
            document.getElementById('confirmation-payment-method').textContent = lastOrder.paymentMethod;

            // Display shipping address
            const shippingAddressContainer = document.getElementById('confirmation-shipping-address');
            if (shippingAddressContainer && lastOrder.shippingAddress) {
                const address = lastOrder.shippingAddress;
                shippingAddressContainer.innerHTML = `
                    <p class="mb-1">${address.fullName}</p>
                    <p class="mb-1">${address.street}</p>
                    <p class="mb-1">${address.city}, ${address.state} ${address.zipCode}</p>
                    <p class="mb-1">${address.country}</p>
                    <p class="mb-1">Phone: ${address.phone}</p>
                    <p class="mb-1">Email: ${address.email}</p>
                `;
            }

            // Remove the temporary order data after displaying
            localStorage.removeItem('lastOrder');

        } else {
            // Handle case where orderId is missing or data mismatch
            orderConfirmationContainer.innerHTML = `
                <div class="alert alert-danger text-center" role="alert">
                    Order details not found or expired.
                </div>
                <div class="text-center">
                    <a href="shop.html" class="btn btn-primary-custom">Continue Shopping</a>
                </div>
            `;
        }
    }


    // --- Scrolling to Section Logic ---
    function scrollToSection() {
        const hash = window.location.hash;
        if (hash) {
            const targetElement = document.querySelector(hash);
            if (targetElement) {
                setTimeout(() => {
                    targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
            }
        }
    }

    scrollToSection();
    window.addEventListener('hashchange', scrollToSection);


    // --- Back to Top Button ---
    const backToTopButton = document.createElement('button');
    backToTopButton.innerHTML = '<i class="fas fa-arrow-up"></i>';
    backToTopButton.classList.add('btn', 'btn-primary-custom', 'rounded-circle', 'back-to-top-btn', 'd-none');
    backToTopButton.setAttribute('aria-label', 'Back to top');
    document.body.appendChild(backToTopButton);

    window.addEventListener('scroll', () => {
        if (window.scrollY > 290) {
            backToTopButton.classList.remove('d-none');
        } else {
            backToTopButton.classList.add('d-none');
        }
    });

    backToTopButton.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
    // --- End Back to Top Button ---


    // --- Theme Toggle Logic ---
    const modeToggle = document.getElementById('modeToggle');

    function applyTheme(theme) {
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            if (modeToggle) {
                modeToggle.textContent = '☀️';
            }
        } else {
            document.body.classList.remove('dark-mode');
            if (modeToggle) {
                modeToggle.textContent = '🌙';
            }
        }
    }

    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme) {
        applyTheme(savedTheme);
    } else {
        applyTheme('light'); // Default to light if no preference saved
    }

    if (modeToggle) {
        modeToggle.addEventListener('click', function () {
            document.body.classList.toggle('dark-mode');

            if (document.body.classList.contains('dark-mode')) {
                localStorage.setItem(THEME_STORAGE_KEY, 'dark');
                modeToggle.textContent = '☀️';
            } else {
                localStorage.setItem(THEME_STORAGE_KEY, 'light');
                modeToggle.textContent = '🌙';
            }
        });
    }

}); // End of DOMContentLoaded

