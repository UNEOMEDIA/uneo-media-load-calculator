<?php
if (! defined('ABSPATH')) {
    exit;
}
?>
<section class="um-load-calc alignwide" data-um-load-calc
    data-capacity="<?php echo esc_attr($model['capacityWh']); ?>"
    data-voltages="<?php echo esc_attr(implode(',', $model['voltages'])); ?>"
    aria-labelledby="<?php echo esc_attr($id . 'title'); ?>">
    <header class="umlc-header">
        <?php if (! empty($model['logo'])) : ?>
            <img class="umlc-logo" src="<?php echo esc_url($model['logo']); ?>" alt="SimpliPhi Power" decoding="async">
        <?php endif; ?>
        <div class="umlc-header-copy">
            <h2 id="<?php echo esc_attr($id . 'title'); ?>">Electrical Load Calculator</h2>
            <p>Enter the quantity and hours each appliance will run during a day or an outage. Use the custom rows for loads you don’t see here.</p>
        </div>
    </header>
    <noscript><p>Enable JavaScript to use the calculator.</p></noscript>
    <form data-calculation novalidate>
        <?php foreach ($model['groups'] as $group_index => $group) : ?>
            <fieldset class="umlc-group">
                <legend><?php echo esc_html($group['name']); ?></legend>
                <div class="umlc-grid umlc-columns" aria-hidden="true">
                    <span>Appliance</span><span>Watts per unit</span><span>Quantity</span><span>Runtime (h)</span><span>Energy (kWh)</span>
                </div>
                <?php foreach ($group['rows'] as $row_index => $row) :
                    $row_id = $id . $group_index . '-' . $row_index . '-';
                    $is_custom = ! empty($row['custom']);
                    ?>
                    <div class="umlc-grid umlc-row" data-load-row>
                        <span class="umlc-appliance" id="<?php echo esc_attr($row_id . 'name'); ?>"><?php echo esc_html($row['name']); ?></span>
                        <?php foreach (['watts' => 'Watts per unit', 'quantity' => 'Quantity', 'hours' => 'Runtime (h)'] as $field => $label) :
                            $input_id = $row_id . $field;
                            ?>
                            <label class="umlc-field" for="<?php echo esc_attr($input_id); ?>">
                                <span class="umlc-field-label" id="<?php echo esc_attr($input_id . '-label'); ?>"><?php echo esc_html($label); ?></span>
                                <input type="number" min="0" step="<?php echo $field === 'quantity' ? '1' : 'any'; ?>"
                                    inputmode="<?php echo $field === 'quantity' ? 'numeric' : 'decimal'; ?>"
                                    id="<?php echo esc_attr($input_id); ?>" data-field="<?php echo esc_attr($field); ?>"
                                    value="<?php echo esc_attr($row[$field] ?? ''); ?>"
                                    aria-labelledby="<?php echo esc_attr($row_id . 'name ' . $input_id . '-label'); ?>"
                                    <?php if ($field === 'watts' && ! $is_custom) { echo 'readonly tabindex="-1"'; } ?>>
                            </label>
                        <?php endforeach; ?>
                        <span class="umlc-energy"><span class="umlc-field-label">Energy (kWh)</span><span data-row-energy aria-label="Energy in kilowatt-hours">0</span></span>
                    </div>
                <?php endforeach; ?>
            </fieldset>
        <?php endforeach; ?>
        <p class="umlc-error" role="alert" data-error hidden></p>
        <div class="umlc-actions"><button type="submit" class="umlc-primary" disabled>Calculate</button><button class="umlc-secondary" type="reset">Reset inputs</button></div>
        <p class="umlc-status" role="status" data-status></p>
    </form>

    <section class="umlc-results" data-results aria-labelledby="<?php echo esc_attr($id . 'results'); ?>" hidden>
        <h3 id="<?php echo esc_attr($id . 'results'); ?>" tabindex="-1">Calculation results</h3>
        <dl class="umlc-metrics">
            <div><dt>Total energy consumption</dt><dd data-result="energy"></dd></div>
            <div><dt>Maximum potential watt draw</dt><dd data-result="watts"></dd></div>
            <?php foreach ($model['voltages'] as $voltage) : ?>
                <div><dt>Current at <?php echo esc_html($voltage); ?> V AC</dt><dd data-current></dd></div>
            <?php endforeach; ?>
            <div class="umlc-metric-batteries"><dt>Minimum PHI 3.8 battery quantity</dt><dd data-result="batteries"></dd></div>
        </dl>
        <p class="umlc-note">Estimate only. Consult a qualified installer or energy professional before selecting equipment.</p>
    </section>

    <section class="umlc-contact" data-contact hidden>
        <form data-contact-demo aria-describedby="<?php echo esc_attr($id . 'demo'); ?>">
            <fieldset>
                <legend class="umlc-contact-cta">Ready to take the next step? Choose from one of the below:</legend>
                <label class="umlc-option"><input type="radio" name="path" value="support" required> Contact SimpliPhi Power support</label>
                <label class="umlc-option"><input type="radio" name="path" value="installer" required> Find a local SimpliPhi installer</label>
            </fieldset>
            <div class="umlc-contact-grid">
                <label>Name <input type="text" autocomplete="name" required></label>
                <label>Email <input type="email" autocomplete="email" required></label>
                <label data-postal hidden>ZIP or postal code <input type="text" autocomplete="postal-code"></label>
                <label class="umlc-message">Message (optional) <textarea rows="3"></textarea></label>
            </div>
            <p class="umlc-note" id="<?php echo esc_attr($id . 'demo'); ?>">Demo form. Use sample information. Entries stay in this browser and are cleared on submission.</p>
            <button type="button" class="umlc-primary" data-demo-button>Submit demo request</button>
            <p class="umlc-status" role="status" data-demo-status></p>
        </form>
    </section>
</section>
