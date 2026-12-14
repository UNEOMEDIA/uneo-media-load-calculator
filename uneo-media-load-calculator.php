<?php
/**
 * Plugin Name: UNEO MEDIA Load Calculator
 * Description: Embeds the SimpliPhi battery-load calculator with a shortcode.
 * Version: 1.0.3
 * Requires at least: 6.3
 * Requires PHP: 7.4
 * Author: UNEO MEDIA
 */

namespace UNEO_MEDIA\LoadCalculator;

if (! defined('ABSPATH')) {
    exit;
}

const TAG = 'uneo_media_load_calculator';
const ASSET = 'uneo-media-load-calculator';
const VERSION = '1.0.3';

function enqueue_assets(): void {
    $url = plugin_dir_url(__FILE__) . 'assets/';
    wp_enqueue_style(ASSET, $url . 'calculator.css', [], VERSION);
    wp_enqueue_script(ASSET, $url . 'calculator.js', [], VERSION, [
        'strategy' => 'defer',
        'in_footer' => true,
    ]);
}

function enqueue_post_assets(): void {
    $post = get_queried_object();
    if (is_singular() && $post instanceof \WP_Post && has_shortcode($post->post_content, TAG)) {
        enqueue_assets();
    }
}

function render(): string {
    $data_file = __DIR__ . '/loads.json';
    $model = is_readable($data_file) ? json_decode(file_get_contents($data_file), true) : null;
    if (empty($model['groups'])) {
        return '<p>The electrical load calculator is temporarily unavailable.</p>';
    }

    enqueue_assets();
    $id = wp_unique_id('umlc-');
    ob_start();
    require __DIR__ . '/view.php';
    return (string) ob_get_clean();
}

add_action('wp_enqueue_scripts', __NAMESPACE__ . '\\enqueue_post_assets');
add_shortcode(TAG, __NAMESPACE__ . '\\render');
