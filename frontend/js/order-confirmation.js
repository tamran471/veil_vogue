document.addEventListener('DOMContentLoaded', function () {
    // Get order data from localStorage or URL parameters
    function loadOrderConfirmation() {
        // Try to get order data from localStorage first
        const orderData = JSON.parse(localStorage.getItem('lastOrder'));

        if (orderData) {
            displayOrderDetails(orderData);
        } else {
            // If no order data, get from URL parameters
            const urlParams = new URLSearchParams(window.location.search);
            const orderId = urlParams.get('orderId');

            if (orderId) {
                // Here you would typically fetch order details from server
                // For now, we'll show a generic message
                document.getElementById('order-id').textContent = `#${orderId}`;
                document.getElementById('ordered-items').innerHTML =
                    '<p class="text-muted">Order details loading...</p>';
            } else {
                // No order data found
                document.querySelector('h1').textContent = 'Order Not Found';
                document.querySelector('.lead').textContent = 'Unable to find order details.';
                document.getElementById('ordered-items').innerHTML =
                    '<p class="text-muted">Please check your order history or contact support.</p>';
            }
        }
    }

    function displayOrderDetails(orderData) {
        // Display order ID
        document.getElementById('order-id').textContent = orderData.orderId || '#VV-0001';

        // Display order date
        const orderDate = orderData.orderDate || new Date();
        document.getElementById('order-date').textContent =
            new Date(orderDate).toLocaleDateString('en-PK', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

        // Display payment method
        document.getElementById('payment-method').textContent =
            orderData.paymentMethod ? orderData.paymentMethod.replace(/([A-Z])/g, ' $1').trim() : 'Cash on Delivery';

        // Calculate delivery date (3-5 business days from order date)
        const deliveryDate = new Date(orderDate);
        deliveryDate.setDate(deliveryDate.getDate() + 4); // Average 4 days
        document.getElementById('delivery-date').textContent =
            deliveryDate.toLocaleDateString('en-PK', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });

        // Display ordered items
        displayOrderedItems(orderData.items || []);

        // Display order totals
        displayOrderTotals(orderData);

        // Display shipping address if available
        if (orderData.shippingAddress) {
            displayShippingAddress(orderData.shippingAddress);
        }
    }

    function displayOrderedItems(items) {
        const orderedItemsContainer = document.getElementById('ordered-items');

        if (items.length === 0) {
            orderedItemsContainer.innerHTML = '<p class="text-muted">No items found.</p>';
            return;
        }

        let itemsHTML = '';
        items.forEach(item => {
            itemsHTML += `
                <div class="row align-items-center mb-3 pb-3 border-bottom">
                    <div class="col-2">
                        <img src="${item.image}" alt="${item.name}" 
                             class="img-fluid rounded" style="max-height: 60px; object-fit: cover;">
                    </div>
                    <div class="col-5">
                        <h6 class="mb-1">${item.name}</h6>
                        <p class="text-muted small mb-0">Quantity: ${item.quantity}</p>
                    </div>
                    <div class="col-5 text-end">
                        <p class="mb-0 fw-bold">PKR ${(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                </div>
            `;
        });

        orderedItemsContainer.innerHTML = itemsHTML;
    }

    function displayOrderTotals(orderData) {
        const subtotal = orderData.subtotal || 0;
        const shipping = orderData.shipping || 250;
        const giftWrapping = orderData.giftWrapping || 0;
        const discount = orderData.discount || 0;
        const total = orderData.total || (subtotal + shipping + giftWrapping - discount);

        document.getElementById('confirmation-subtotal').textContent = `PKR ${subtotal.toLocaleString()}`;
        document.getElementById('confirmation-shipping').textContent = `PKR ${shipping.toLocaleString()}`;
        document.getElementById('confirmation-gift').textContent = `PKR ${giftWrapping.toLocaleString()}`;
        document.getElementById('confirmation-total').textContent = `PKR ${total.toLocaleString()}`;

        // Show discount if applicable
        if (discount > 0) {
            document.getElementById('discount-row').style.display = 'block';
            document.getElementById('confirmation-discount').style.display = 'block';
            document.getElementById('confirmation-discount').textContent = `-PKR ${discount.toLocaleString()}`;
        }
    }

    function displayShippingAddress(address) {
        const addressContainer = document.getElementById('shipping-address');
        if (address && address.fullName) {
            addressContainer.innerHTML = `
            <p class="mb-1 fw-bold">${address.fullName}</p>
            <p class="mb-1">${address.street}</p>
            <p class="mb-1">${address.city}, ${address.state} ${address.zipCode}</p>
            <p class="mb-1">${address.country}</p>
            <p class="mb-1"><i class="fas fa-phone me-2"></i>${address.phone}</p>
            <p class="mb-0"><i class="fas fa-envelope me-2"></i>${address.email}</p>
        `;
        } else {
            addressContainer.innerHTML = `
            <p class="text-muted mb-0">Shipping address not provided</p>
        `;
        }
    }

    // Initialize order confirmation page
    loadOrderConfirmation();
});

// Add confetti animation
function launchConfetti() {
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];

    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        confetti.style.left = Math.random() * 100 + 'vw';
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animation = `confetti ${Math.random() * 3 + 2}s linear forwards`;
        document.body.appendChild(confetti);

        setTimeout(() => {
            confetti.remove();
        }, 5000);
    }
}

// Print order functionality
function setupPrintOrder() {
    const printBtn = document.createElement('button');
    printBtn.className = 'btn btn-outline-secondary btn-lg';
    printBtn.innerHTML = '<i class="fas fa-print me-2"></i>Print Order';
    printBtn.onclick = () => window.print();

    const actionButtons = document.querySelector('.action-buttons');
    if (actionButtons) {
        actionButtons.appendChild(printBtn);
    }
}

// Download invoice functionality - FIXED VERSION
function setupDownloadInvoice() {
    const downloadBtn = document.createElement('button');
    downloadBtn.className = 'btn btn-invoice btn-lg mt-2';
    downloadBtn.innerHTML = '<i class="fas fa-download me-2"></i>Download Invoice';
    downloadBtn.onclick = generateInvoice;

    const actionButtons = document.querySelector('.text-center.mt-5');
    if (actionButtons) {
        // Add download button to existing button group
        actionButtons.appendChild(downloadBtn);
    }
}

function generateInvoice() {
    const orderData = JSON.parse(localStorage.getItem('lastOrder'));
    if (!orderData) {
        alert('No order data found!');
        return;
    }

    // Create a more detailed invoice
    const invoiceContent = `
╔══════════════════════════════════════╗
║           VEIL & VOGUE               ║
║          OFFICIAL INVOICE            ║
╚══════════════════════════════════════╝

Order ID: ${orderData.orderId}
Date: ${new Date(orderData.orderDate).toLocaleDateString('en-PK')}
Time: ${new Date(orderData.orderDate).toLocaleTimeString('en-PK')}

──────────────────────────────────────
            ORDER DETAILS
──────────────────────────────────────
${orderData.items.map(item =>
        `${item.name.padEnd(30)} 
     Qty: ${item.quantity.toString().padStart(2)} × PKR ${item.price.toLocaleString().padStart(6)} = PKR ${(item.price * item.quantity).toLocaleString().padStart(8)}`
    ).join('\n')}

──────────────────────────────────────
             ORDER SUMMARY
──────────────────────────────────────
Subtotal:${' '.repeat(20)}PKR ${orderData.subtotal.toLocaleString().padStart(8)}
Shipping:${' '.repeat(19)}PKR ${orderData.shipping.toLocaleString().padStart(8)}
${orderData.giftWrapping > 0 ? `Gift Wrapping:${' '.repeat(11)}PKR ${orderData.giftWrapping.toLocaleString().padStart(8)}` : ''}
${orderData.discount > 0 ? `Discount:${' '.repeat(17)}-PKR ${orderData.discount.toLocaleString().padStart(8)}` : ''}
──────────────────────────────────────
TOTAL:${' '.repeat(21)}PKR ${orderData.total.toLocaleString().padStart(8)}
──────────────────────────────────────

Payment Method: ${orderData.paymentMethod ? orderData.paymentMethod.replace(/([A-Z])/g, ' $1').trim() : 'Cash on Delivery'}

Thank you for shopping with Veil & Vogue!
We appreciate your business 💝

Contact: +92 314 4129295
Email: info@veilvogue.com
Website: www.veilvogue.com
    `;

    // Create and download the file
    const blob = new Blob([invoiceContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${orderData.orderId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Show success message
    const originalText = downloadBtn.innerHTML;
    downloadBtn.innerHTML = '<i class="fas fa-check me-2"></i>Invoice Downloaded!';
    downloadBtn.classList.add('btn-success');
    downloadBtn.classList.remove('btn-invoice');

    setTimeout(() => {
        downloadBtn.innerHTML = originalText;
        downloadBtn.classList.remove('btn-success');
        downloadBtn.classList.add('btn-invoice');
    }, 2000);
}
// Initialize enhanced features
function initializeEnhancedFeatures() {
    // Launch confetti on page load
    setTimeout(launchConfetti, 1000);

    // Add print and download buttons
    setupPrintOrder();
    setupDownloadInvoice();

    // Add order tracking timeline if needed
    setupOrderTimeline();
}

// Call this in your DOMContentLoaded
initializeEnhancedFeatures();



// Order Tracking Timeline - FIXED VERSION
function setupOrderTimeline() {
    const orderData = JSON.parse(localStorage.getItem('lastOrder'));
    if (!orderData) return;

    const orderDate = new Date(orderData.orderDate);

    // Calculate timeline dates
    const processingDate = new Date(orderDate);
    processingDate.setDate(processingDate.getDate() + 1);

    const shippedDate = new Date(orderDate);
    shippedDate.setDate(shippedDate.getDate() + 2);

    const deliveryDate = new Date(orderDate);
    deliveryDate.setDate(deliveryDate.getDate() + 4);

    // Update timeline dates
    document.getElementById('order-date-timeline').textContent =
        orderDate.toLocaleDateString('en-PK', { weekday: 'short', month: 'short', day: 'numeric' });

    document.getElementById('processing-date-timeline').textContent =
        processingDate.toLocaleDateString('en-PK', { weekday: 'short', month: 'short', day: 'numeric' });

    document.getElementById('shipped-date-timeline').textContent =
        shippedDate.toLocaleDateString('en-PK', { weekday: 'short', month: 'short', day: 'numeric' });

    document.getElementById('delivery-date-timeline').textContent =
        deliveryDate.toLocaleDateString('en-PK', { weekday: 'short', month: 'short', day: 'numeric' });

    // Add active states based on current date
    const currentDate = new Date();
    const timelineItems = document.querySelectorAll('.timeline-item');

    timelineItems.forEach((item, index) => {
        if (index === 0) {
            item.classList.add('active'); // Order confirmed is always active
        } else if (index === 1 && currentDate >= processingDate) {
            item.classList.add('active'); // Processing
        } else if (index === 2 && currentDate >= shippedDate) {
            item.classList.add('active'); // Shipped
        } else if (index === 3 && currentDate >= deliveryDate) {
            item.classList.add('active'); // Delivered
        }
    });
}