/**
 * API Service for Crate
 * Connects React frontend directly to the FastAPI backend
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

async function request(path, options = {}, fallbackMessage = 'Request failed') {
  const response = await fetch(`${API_BASE_URL}${path}`, options);
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: fallbackMessage }));
    throw new Error(errorData.detail || fallbackMessage);
  }
  return response.json();
}

function serializeProduct(productData) {
  return JSON.stringify({
    name: productData.name,
    description: productData.description,
    price: parseFloat(productData.price),
    quantity: parseInt(productData.quantity, 10),
  });
}

export function getWelcomeMessage() {
  return request('/', {}, 'Could not reach server');
}

export function getProducts() {
  return request('/products', {}, 'Could not load products');
}

export function getProductById(productId) {
  return request(`/products/${Number(productId)}`, {}, 'Could not load product');
}

export function createProduct(productData) {
  return request(
    '/products',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: serializeProduct(productData),
    },
    'Could not add product'
  );
}

export function restockProduct(productId, amount = 10) {
  return request(
    `/products/${Number(productId)}/restock?amount=${Number(amount)}`,
    { method: 'POST' },
    'Could not restock product'
  );
}

export function updateProduct(productId, productData) {
  return request(
    `/products/${Number(productId)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: serializeProduct(productData),
    },
    'Could not save changes'
  );
}

export function deleteProduct(productId) {
  return request(
    `/products/${Number(productId)}`,
    { method: 'DELETE' },
    'Could not delete product'
  );
}
