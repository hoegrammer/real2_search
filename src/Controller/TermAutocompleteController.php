<?php

namespace Drupal\paper_search\Controller;

use Drupal\Component\Utility\Html;
use Drupal\Core\Controller\ControllerBase;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;

/**
 * Returns taxonomy term names (no IDs) for the paper search boxes.
 */
class TermAutocompleteController extends ControllerBase {

  public function handle(Request $request, string $vid): JsonResponse {
    $q = trim((string) $request->query->get('q', ''));
    $matches = [];

    if ($q !== '') {
      $storage = $this->entityTypeManager()->getStorage('taxonomy_term');
      $tids = $storage->getQuery()
        ->accessCheck(TRUE)
        ->condition('vid', $vid)
        ->condition('status', 1)
        ->condition('name', $q, 'CONTAINS')
        ->sort('name')
        ->range(0, 15)
        ->execute();

      $seen = [];
      foreach ($storage->loadMultiple($tids) as $term) {
        $name = $term->label();
        // Two terms with the same name only need one suggestion.
        if (isset($seen[$name])) {
          continue;
        }
        $seen[$name] = TRUE;
        $matches[] = [
          'value' => $name,
          'label' => Html::escape($name),
        ];
        if (count($matches) >= 10) {
          break;
        }
      }
    }

    return new JsonResponse($matches);
  }

}
