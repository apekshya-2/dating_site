<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Interest vector dimensions
    |--------------------------------------------------------------------------
    |
    | Ordered keys used when User interest_vector is stored as an associative
    | JSON object. Cosine similarity uses values in this key order only.
    |
    */

    'interest_keys' => [
        'music',
        'sports',
        'travel',
        'food',
        'books',
        'gaming',
        'art',
        'fitness',
    ],

];
