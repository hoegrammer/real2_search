/**
 * @file
 * Paper search: whole-name suggestions, search-on-click and clear buttons.
 *
 * Drupal's autocomplete treats commas as separators between several terms,
 * which breaks names like "Akwataghibe, N. N.". For the author and keyword
 * boxes we send the whole typed text and put back just the chosen name.
 */
(function ($, Drupal, once) {
  function submitForm(input) {
    $(input.form).find('[type="submit"]').first().trigger('click');
  }

  Drupal.behaviors.paperSearchAutosubmit = {
    attach(context) {
      once('paper-search-term', 'input.paper-search-term', context).forEach((input) => {
        const $input = $(input);
        if (!$input.autocomplete('instance')) {
          return;
        }

        // Search on everything typed, not just the text after the last comma.
        $input.autocomplete('option', 'source', (request, response) => {
          $.getJSON(input.getAttribute('data-autocomplete-path'), { q: request.term })
            .done(response)
            .fail(() => response([]));
        });

        $input.on('autocompleteselect', (event, ui) => {
          // Drupal's own handler runs after this event and rewrites the value,
          // so set the clean name and submit on the next tick.
          setTimeout(() => {
            input.value = ui.item.value;
            input.dispatchEvent(new Event('input'));
            submitForm(input);
          }, 0);
        });
      });
    },
  };

  Drupal.behaviors.paperSearchClear = {
    attach(context) {
      once('paper-search-clear', 'input.paper-search-clearable', context).forEach((input) => {
        // Positioning is set inline so theme styles and cached CSS can't move it.
        const wrapper = document.createElement('span');
        wrapper.className = 'paper-search-field';
        wrapper.style.cssText = 'position:relative;display:inline-block;max-width:100%;vertical-align:middle;';
        input.parentNode.insertBefore(wrapper, input);
        wrapper.appendChild(input);

        input.style.setProperty('padding-right', '2.25rem', 'important');
        input.style.setProperty('margin', '0', 'important');
        if (input.classList.contains('paper-search-term')) {
          // Hide the theme's autocomplete icon; the × takes its place.
          input.style.setProperty('background-image', 'none', 'important');
        }

        const label = input.labels && input.labels[0] ? input.labels[0].textContent.trim() : '';
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'paper-search-clear';
        button.innerHTML = '&times;';
        button.setAttribute('aria-label', Drupal.t('Clear @label', { '@label': label }));
        button.style.cssText = [
          'position:absolute', 'top:50%', 'right:0.5rem', 'transform:translateY(-50%)',
          'width:1.5rem', 'height:1.5rem', 'min-width:0', 'min-height:0',
          'margin:0', 'padding:0', 'border:0', 'border-radius:50%', 'box-shadow:none',
          'background:transparent', 'color:#666', 'font-size:1.25rem', 'line-height:1.5rem',
          'text-align:center', 'cursor:pointer', 'z-index:2',
        ].map((rule) => `${rule} !important`).join(';');
        wrapper.appendChild(button);

        const toggle = () => {
          button.style.setProperty('display', input.value === '' ? 'none' : 'block', 'important');
        };
        toggle();
        input.addEventListener('input', toggle);

        button.addEventListener('click', () => {
          input.value = '';
          toggle();
          submitForm(input);
        });
      });
    },
  };
})(jQuery, Drupal, once);
