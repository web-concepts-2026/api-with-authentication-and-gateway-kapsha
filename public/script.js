const API_URL = 'https://http-api-1.zavhorodnii.org/api/products';
const LIMIT = 10;

let productList;
let prevBtn;
let nextBtn;
let pageInfo;

function start() {
  productList = document.getElementById('products');
  const buttons = document.querySelectorAll('#pagination button');
  prevBtn = buttons[0];
  nextBtn = buttons[1];
  pageInfo = document.querySelector('#pagination .page-info');

  prevBtn.addEventListener('click', function () {
    loadProducts(currentPage - 1);
  });

  nextBtn.addEventListener('click', function () {
    loadProducts(currentPage + 1);
  });

  loadProducts(1);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start);
} else {
  start();
}
let currentPage = 1;

function createCard(product) {
  const card = document.createElement('article');
  card.className = 'product';

  if (product.is_featured === 1) {
    card.classList.add('featured');
  }

  if (product.stock_quantity === 0) {
    card.classList.add('out-of-stock');
  }

  const image = document.createElement('div');
  image.className = 'product-image';

  if (product.is_featured === 1) {
    const featuredTag = document.createElement('span');
    featuredTag.className = 'tag';
    featuredTag.textContent = 'Featured';
    image.append(featuredTag);
  }

  if (product.sale_price !== null) {
    const discount = Math.round((1 - product.sale_price / product.price) * 100);
    const saleTag = document.createElement('span');
    saleTag.className = 'tag tag-sale';
    saleTag.textContent = '-' + discount + '%';
    image.append(saleTag);
  }

  const body = document.createElement('div');
  body.className = 'product-body';

  const title = document.createElement('h2');
  title.className = 'product-title';
  title.textContent = product.name;

  const description = document.createElement('p');
  description.className = 'product-desc';
  description.textContent = product.description;

  const meta = document.createElement('p');
  meta.className = 'product-meta';
  if (product.stock_quantity > 0){
    meta.textContent = '★ ' + product.rating_average + ' (' + product.rating_count + ') · In stock: ' + product.stock_quantity;
  }
  else {
    meta.textContent = '★ ' + product.rating_average + ' (' + product.rating_count + ') · Out of stock';
  }

  const footer = document.createElement('div');
  footer.className = 'product-footer';

  const price = document.createElement('p');
  price.className = 'price';
  if (product.sale_price !== null) {
    const old_price = document.createElement('span');
    old_price.className = 'old-price';
    old_price.textContent = '$' + product.price.toFixed(2);

    const new_price = document.createElement('span');
    new_price.className = 'sale';
    new_price.textContent ='$' + product.sale_price.toFixed(2);
    price.append(old_price, new_price);
  }
  else {
    price.textContent = '$' + product.price.toFixed(2);
  }

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn btn-primary btn-sm';
  button.textContent = 'Add to cart';
  if (product.stock_quantity === 0) {
    button.disabled = true;
  }

  footer.append(price, button);
  body.append(title, description, meta, footer);
  card.append(image, body);

  return card;
}

async function loadProducts(page) {
  try {
    const response = await fetch(API_URL + '?page=' + page + '&limit=' + LIMIT);
    if (!response.ok) {
      throw new Error('Request failed');
    }

    const result = await response.json();
    productList.replaceChildren();

    result.data.forEach(function (product){
      productList.append(createCard(product));
    });

    currentPage = result.pagination.page;
    pageInfo.textContent = 'Page ' + currentPage + ' of ' + result.pagination.totalPages;
    prevBtn.disabled = !result.pagination.hasPrev;
    nextBtn.disabled = !result.pagination.hasNext;
  }
  catch (Error) {
    productList.replaceChildren();
    const errorMessage = document.createElement('p');
    errorMessage.className = 'status error';
    errorMessage.textContent = 'Could not load products.';
    productList.append(errorMessage);
  }
}


