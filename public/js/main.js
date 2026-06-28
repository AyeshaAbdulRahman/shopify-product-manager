/**
 * public/js/main.js
 * -----------------------------------------------------------------------
 * Small progressive-enhancement script for the server-rendered dashboard.
 * Currently handles a confirmation prompt before deleting a product so
 * a misclick doesn't immediately destroy data.
 * -----------------------------------------------------------------------
 */

document.addEventListener('DOMContentLoaded', () => {
  const deleteForms = document.querySelectorAll('.delete-product-form');

  deleteForms.forEach((form) => {
    form.addEventListener('submit', (event) => {
      const confirmed = window.confirm('Are you sure you want to delete this product? This action cannot be undone.');
      if (!confirmed) {
        event.preventDefault();
      }
    });
  });
});
