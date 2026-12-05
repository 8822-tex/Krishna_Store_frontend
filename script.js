
let products = [];
let cart = [];

// LIVE BACKEND API
const API_URL = "https://krishna-store.onrender.com";

// 1. LOAD PRODUCTS
async function loadProducts() {
    const productList = document.getElementById("product-list");

    try {
        productList.innerHTML = "<p>Loading products...</p>";

        const response = await fetch(
            `${API_URL}/api/products`
        );

        if (!response.ok) {
            throw new Error(`Server Error: ${response.status}`);
        }

        products = await response.json();

        if (!Array.isArray(products)) {
            throw new Error("Invalid products response");
        }

        displayProducts(products);

        console.log("Products loaded successfully!");

    } catch (error) {
        console.error("Backend Error:", error);

        productList.innerHTML =
            "<p>Unable to load products. Please try again later.</p>";
    }
}

// 2. DISPLAY PRODUCTS
function displayProducts(items) {
    const productList = document.getElementById("product-list");

    productList.innerHTML = "";

    if (items.length === 0) {
        productList.innerHTML = "<p>No products found.</p>";
        return;
    }

    items.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        const image = document.createElement("img");

        image.src = product.image || "";
        image.alt = product.name;
        image.className = "product-image";

        image.style.width = "100%";
        image.style.height = "200px";
        image.style.objectFit = "contain";
        image.style.borderRadius = "10px";

        if (!product.image) {
            image.style.display = "none";
        }

        image.onerror = function () {
            this.style.display = "none";
        };

        const title = document.createElement("h3");
        title.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = "Price: ₹" + product.price;

        const button = document.createElement("button");
        button.textContent = "Add to Cart";

        button.addEventListener("click", function () {
            addToCart(product.id);
        });

        card.appendChild(image);
        card.appendChild(title);
        card.appendChild(price);
        card.appendChild(button);

        productList.appendChild(card);
    });
}

// 3. ADD TO CART
function addToCart(id) {
    const product = products.find(p => p.id === id);

    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCart();
}

// 4. UPDATE CART
function updateCart() {
    const cartItems = document.getElementById("cart-items");
    const count = document.getElementById("cart-count");

    if (!cartItems || !count) return;

    cartItems.innerHTML = "";

    let total = 0;
    let totalItems = 0;

    cart.forEach(item => {
        total += item.price * item.quantity;
        totalItems += item.quantity;

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        const name = document.createElement("span");
        name.textContent = item.name;

        const price = document.createElement("span");
        price.textContent = "₹" + item.price;

        const minus = document.createElement("button");
        minus.textContent = "−";
        minus.addEventListener("click", () => {
            changeQty(item.id, -1);
        });

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.addEventListener("click", () => {
            changeQty(item.id, 1);
        });

        cartItem.append(name, price, minus, quantity, plus);
        cartItems.appendChild(cartItem);
    });

    if (cart.length === 0) {
        cartItems.textContent = "Your cart is empty.";
    }

    count.textContent = totalItems;

    const totalElement = document.getElementById("cart-total");

    if (totalElement) {
        totalElement.textContent = "Total: ₹" + total;
    }
}

// 5. CHANGE QUANTITY
function changeQty(id, change) {
    const item = cart.find(p => p.id === id);

    if (!item) return;

    item.quantity += change;

    if (item.quantity <= 0) {
        cart = cart.filter(p => p.id !== id);
    }

    updateCart();
}

// 6. SHOW CART
function showCart() {
    document.getElementById("cart-section")
        ?.scrollIntoView({
            behavior: "smooth"
        });
}

// 7. SEARCH PRODUCTS
function searchProducts() {
    const query = document.getElementById("search-input")
        .value.toLowerCase().trim();

    const filtered = products.filter(product =>
        product.name.toLowerCase().includes(query)
    );

    displayProducts(filtered);
}

// 8. CHECKOUT
function checkout() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    document.getElementById("checkout-section")
        ?.scrollIntoView({
            behavior: "smooth"
        });
}

// 9. PLACE ORDER
async function placeOrder(event) {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Your cart is empty!");
        return;
    }

    const name = document.getElementById("customer-name").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const address = document.getElementById("customer-address").value.trim();

    if (!/^[0-9]{10}$/.test(phone)) {
        alert("Please enter a valid 10-digit phone number.");
        return;
    }

    const order = {
        customer: name,
        phone: phone,
        address: address,
        items: cart.map(item => ({
            id: item.id,
            quantity: item.quantity
        }))
    };

    const submitButton = event.target.querySelector(
        'button[type="submit"]'
    );

    if (submitButton) submitButton.disabled = true;

    try {
        const response = await fetch(
            `${API_URL}/api/orders`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(order)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Order failed");
        }

        alert("Order placed successfully!");

        console.log("Saved Order:", result.order);

        cart = [];
        updateCart();

        event.target.reset();

    } catch (error) {
        console.error("Order Error:", error);

        alert("Unable to place order: " + error.message);

    } finally {
        if (submitButton) submitButton.disabled = false;
    }
}

// 10. INITIALIZE WEBSITE
document.addEventListener("DOMContentLoaded", function () {
    updateCart();
    loadProducts();

    const checkoutForm = document.getElementById("checkout-form");

    if (checkoutForm) {
        checkoutForm.addEventListener("submit", placeOrder);
    }
});
