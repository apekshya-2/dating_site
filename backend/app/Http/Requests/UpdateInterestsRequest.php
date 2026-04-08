<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class UpdateInterestsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $keys = config('matchmaking.interest_keys', []);
        $rules = [
            'interests' => ['required', 'array'],
        ];
        foreach ($keys as $key) {
            $rules["interests.{$key}"] = ['required', 'numeric', 'between:0,1'];
        }

        return $rules;
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $v) {
            $keys = config('matchmaking.interest_keys', []);
            $data = $this->input('interests');
            if (! is_array($data)) {
                return;
            }
            foreach ($data as $k => $_) {
                if (! in_array($k, $keys, true)) {
                    $v->errors()->add('interests', "Unknown interest key: {$k}");
                }
            }
        });
    }
}
