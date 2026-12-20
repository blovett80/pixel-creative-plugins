<?php
/**
 * Plugin Name: Pixel Media for PixelDojo and PixelRouter
 * Description: Generate images in Media and in the WooCommerce product editor with your own provider key.
 * Version: 0.2.2
 * Author: PixelDojo
 * Requires at least: 6.2
 * Requires PHP: 7.4
 * License: GPL-2.0-or-later
 */
namespace PixelMedia;
defined( 'ABSPATH' ) || exit;

add_action( 'admin_menu', function () {
    add_media_page( 'Generate image', 'Generate image', 'upload_files', 'pixel-media', function () {
        echo '<div class="wrap"><h1>Generate image</h1>';
        panel();
        echo '</div>';
    } );
} );
add_action( 'add_meta_boxes_product', function ( $post ) {
    if ( class_exists( 'WooCommerce' ) && current_user_can( 'upload_files' ) && current_user_can( 'edit_post', $post->ID ) ) {
        add_meta_box( 'pixel-media-box', 'Generate product image', __NAMESPACE__ . '\\panel', 'product', 'side' );
    }
} );

function panel( $product = null ) {
    wp_enqueue_script( 'pixel-media', plugins_url( 'panel.js', __FILE__ ), array(), '0.2.2', true );
    ?>
    <div id="pixel-media" data-token="<?php echo esc_attr( wp_create_nonce( 'pixel-media' ) ); ?>" style="max-width:540px">
        <p><label>Provider<br><select class="widefat" data-provider><option>PixelDojo</option><option>PixelRouter</option></select></label></p>
        <p><label>API key<input class="widefat" type="password" autocomplete="off" data-key></label></p>
        <p><label>Describe your image<textarea class="widefat" data-prompt rows="4" maxlength="1800" placeholder="Studio photo of a ceramic cup on pale linen"></textarea></label></p>
        <p><label>Aspect ratio <select data-ratio><option>1:1</option><option>16:9</option><option>9:16</option></select></label></p>
        <p>Your site passes the prompt and key to the selected provider. Images are saved to the Media Library and may be public. Live requests spend credits. PixelRouter is capped at $0.25 per image.</p>
        <button type="button" class="button button-primary" data-run>Generate image</button>
        <details><summary>Resume existing job</summary>
            <label>Job ID<input class="widefat" data-id></label>
            <button type="button" class="button" data-resume>Check and import</button>
        </details>
        <p data-status role="status"></p>
        <div data-result hidden>
            <img data-preview alt="Generated preview" style="max-width:100%"><br>
            <a data-link target="_blank" rel="noopener">Edit in Media Library</a>
            <?php if ( $product ) : ?>
                <p><button type="button" class="button" data-use>Set product image</button></p>
                <p><button type="button" class="button" data-gallery>Add to product gallery</button></p>
            <?php endif; ?>
        </div>
    </div>
    <?php
}

function fail( $message ) {
    wp_send_json_error( $message, 400 );
}

function api( $router, $key, $path, $body = null, $token = '' ) {
    $args = array(
        'method' => $body ? 'POST' : 'GET',
        'timeout' => 25, 'redirection' => 0, 'limit_response_size' => 524288,
        'headers' => array( 'Authorization' => 'Bearer ' . $key, 'Content-Type' => 'application/json' ),
    );
    if ( $body ) {
        $args['body'] = wp_json_encode( $body );
    }
    if ( $token ) {
        $args['headers']['Idempotency-Key'] = $token;
    }
    $res = wp_remote_request( ( $router ? 'https://pixelrouter.ai/v1/' : 'https://pixeldojo.ai/api/v1/' ) . $path, $args );
    $row = json_decode( wp_remote_retrieve_body( $res ), true );
    $code = wp_remote_retrieve_response_code( $res );
    if ( $code < 200 || $code >= 300 || ! is_array( $row ) ||
        ( $router && ( $row['sandbox'] ?? null ) !== ( strpos( $key, 'pr_test_' ) === 0 ) ) ) {
        fail( 'Provider request failed. Check provider activity before generating again.' );
    }
    return $row;
}

function import_image( $url, $sandbox, $router ) {
    if ( $sandbox && strpos( $url, '/media/' ) === 0 ) {
        $url = 'https://pixelrouter.ai' . $url;
    }
    // Live Router responses can point directly at the supplier's temporary image.
    $hosts = $router
        ? '(?:pixelrouter\.ai/|im\.runware\.ai/image/|api\.pruna\.ai/v1/predictions/delivery/|cdn\.wavespeed\.ai/|d2h7xmz5gqybh9\.cloudfront\.net/output/)'
        : '(?:cdn\.|temp\.)?pixeldojo\.ai/';
    if ( $sandbox ) {
        $hosts = 'pixelrouter\.ai/media/';
    }
    if ( ! preg_match( '~^https://' . $hosts . '[^\s\\\\#]+$~D', $url )
        || preg_match( '~(?:^|/)(?:\.|%2e){1,2}(?:/|$)~i', wp_parse_url( $url, PHP_URL_PATH ) ) ) {
        fail( 'Unsupported result host. Check your provider dashboard.' );
    }
    require_once ABSPATH . 'wp-admin/includes/file.php';
    require_once ABSPATH . 'wp-admin/includes/media.php';
    require_once ABSPATH . 'wp-admin/includes/image.php';
    $limit = min( wp_max_upload_size(), 32 * MB_IN_BYTES );
    $tmp = wp_tempnam( 'generated' );
    if ( ! $tmp ) {
        fail( 'Temporary file unavailable.' );
    }
    $res = wp_safe_remote_get( $url, array(
        'timeout' => 30, 'redirection' => 0, 'stream' => true,
        'filename' => $tmp, 'limit_response_size' => $limit + 1,
    ) );
    clearstatcache( true, $tmp );
    $size = wp_getimagesize( $tmp );
    $ext = array( 'image/png' => 'png', 'image/jpeg' => 'jpg', 'image/webp' => 'webp' );
    if ( wp_remote_retrieve_response_code( $res ) !== 200 || ! $size || ! isset( $ext[ $size['mime'] ] )
        || filesize( $tmp ) > $limit || $size[0] * $size[1] > 32000000 ) {
        wp_delete_file( $tmp );
        fail( 'Download failed or unsupported image. Resume this job to retry.' );
    }
    $id = media_handle_sideload( array( 'tmp_name' => $tmp, 'name' => 'pixel-' . wp_generate_uuid4() . '.' . $ext[ $size['mime'] ] ), 0 );
    if ( is_wp_error( $id ) ) {
        wp_delete_file( $tmp );
        fail( 'Media Library import failed. Check upload settings and resume this job.' );
    }
    return array( 'attachment' => $id, 'src' => wp_get_attachment_url( $id ), 'edit' => get_edit_post_link( $id, 'raw' ) );
}

add_action( 'wp_ajax_pixel_media', function () {
    check_ajax_referer( 'pixel-media', 'token' );
    if ( ! current_user_can( 'upload_files' ) ) {
        wp_send_json_error( 'Upload permission required.', 403 );
    }
    $fields = array();
    foreach ( array( 'provider', 'key', 'mode', 'ratio', 'request_id', 'approved', 'id' ) as $name ) {
        $fields[ $name ] = isset( $_POST[ $name ] ) && is_string( $_POST[ $name ] )
            ? sanitize_text_field( wp_unslash( $_POST[ $name ] ) ) : '';
    }
    $provider = $fields['provider'];
    $router = $provider === 'PixelRouter';
    $key = $fields['key'];
    if ( ( ! $router && $provider !== 'PixelDojo' ) || ! preg_match( '/^[!-~]{1,512}$/D', $key )
        || $router !== ( strpos( $key, 'pr_' ) === 0 )
        || ( $router && ! preg_match( '/^pr_(?:test_[a-f0-9]{48}|live_[a-f0-9]{64})$/D', $key ) ) ) {
        fail( 'Check your selected provider and key.' );
    }
    $sandbox = strpos( $key, 'pr_test_' ) === 0;
    $pattern = '/^[A-Za-z0-9_-]{1,160}$/D';
    if ( $fields['mode'] === 'submit' ) {
        $ratio = $fields['ratio'];
        $prompt = isset( $_POST['prompt'] ) && is_string( $_POST['prompt'] )
            ? sanitize_textarea_field( wp_unslash( $_POST['prompt'] ) ) : '';
        $token = $fields['request_id'];
        if ( ! wp_is_uuid( $token, 4 ) || ! $prompt || strlen( $prompt ) > 7200 ||
            ! in_array( $ratio, array( '1:1', '16:9', '9:16' ), true ) || ( ! $sandbox && $fields['approved'] !== 'yes' ) ) {
            fail( 'Check the prompt, aspect ratio and paid request confirmation.' );
        }
        $body = array( 'prompt' => $prompt, 'aspect_ratio' => $ratio );
        if ( $router ) {
            $body += array( 'type' => 'image', 'model' => 'auto', 'max_cost' => 0.25 );
            for ( $i = 0; $i < 2; $i++ ) {
                $q = api( true, $key, 'quotes', $body );
                $cost = $q['cost_usd'] ?? null;
                $model = $q['model'] ?? '';
                if ( ( $q['type'] ?? '' ) !== 'image' || ! preg_match( '~^[\w.-]+/[\w.-]+$~D', $model )
                    || ( $i && $body['model'] !== $model ) || ! ( is_float( $cost ) || is_int( $cost ) )
                    || $cost < 0 || $cost > $body['max_cost'] ) {
                    fail( 'Invalid quote or price above limit.' );
                }
                $body['model'] = $model;
                $body['max_cost'] = $cost ?: 0.000001;
            }
        }
        $row = api( $router, $key, $router ? 'generations' : 'models/p-image/run', $body, $token );
        $id = $row[ $router ? 'id' : 'jobId' ] ?? '';
        if ( ! is_string( $id ) || ! preg_match( $pattern, $id ) ) {
            fail( 'Missing job ID. Check provider activity before retrying.' );
        }
        wp_send_json_success( array( 'id' => $id ) );
    }
    $id = $fields['id'];
    if ( $fields['mode'] !== 'poll' || ! preg_match( $pattern, $id ) ) {
        fail( 'Enter a valid job ID.' );
    }
    $row = api( $router, $key, ( $router ? 'generations/' : 'jobs/' ) . $id );
    if ( ( $router && ( ( $row['type'] ?? '' ) !== 'image' || ( $row['id'] ?? '' ) !== $id ) )
        || ( ! $router && ( $row['jobId'] ?? $id ) !== $id ) ) {
        fail( 'Unexpected job.' );
    }
    $status = $row['status'] ?? '';
    if ( in_array( $status, array( 'failed', 'cancelled', 'canceled', 'expired' ), true ) ) {
        fail( 'Job failed or expired. Check provider activity.' );
    }
    if ( $status !== 'completed' ) {
        wp_send_json_success( array( 'pending' => true ) );
    }
    $url = $router ? ( $row['output'] ?? null ) : ( $row['output']['images'][0] ?? null );
    if ( ! is_string( $url ) ) {
        fail( 'Missing image output.' );
    }
    wp_send_json_success( import_image( $url, $sandbox, $router ) );
} );
