# Aimeos Prisma for PHP

Use PHP 8.2 or newer with Composer and the curl, gd and fileinfo extensions. Start in a separate test directory. The instructions below pin the source so you can check the exact provider code before installing it. Choose one checkout. The PixelDojo checkout includes both providers.

## PixelDojo

The [PixelDojo provider](https://github.com/aimeos/prisma/pull/212) was merged on December 21, 2026 after the 0.8.0 release. The pinned source supports P-Image, P-Image Edit and P-Video. Set PIXELDOJO_API_KEY on the server. Submitting a run spends credits. The Pixel Router test key does not work here.

```sh
git clone --single-branch --branch master https://github.com/aimeos/prisma.git prisma-preview
cd prisma-preview
git checkout --detach 2c207870168fe99d8085e28fe3122a5a5d73d45a
composer install --no-dev --no-plugins --no-scripts
```

## PixelRouter

[Pixel Router support](https://github.com/aimeos/prisma/pull/211) is merged upstream. Set PIXELROUTER_API_KEY on the server. Start with a test key and simulated balance for sample media. Live keys spend USD. The example sets a per-job maximum.

```sh
git clone --single-branch --branch master https://github.com/aimeos/prisma.git prisma-preview
cd prisma-preview
git checkout --detach f692b7c2e480c44dccbf328f921d7ff5b5d1abe7
composer install --no-dev --no-plugins --no-scripts
```

## Generate and resume

Save the example as generate.php inside the selected checkout. Run it from the command line. Use the same provider, media type and account when resuming. Keep API keys out of browser code and source control.

```php
<?php
require __DIR__ . '/vendor/autoload.php';

use Aimeos\Prisma\Prisma;

$name = $argv[1] ?? '';
$type = $argv[2] ?? '';
$action = $argv[3] ?? '';
if (!in_array($name, ['pixeldojo', 'pixelrouter'], true)
    || !in_array($type, ['image', 'video'], true)) {
    throw new InvalidArgumentException('Choose pixeldojo or pixelrouter and image or video.');
}

$key = getenv(strtoupper($name) . '_API_KEY');
if (!$key) {
    throw new RuntimeException('Missing provider API key.');
}

$client = ($type === 'image' ? Prisma::image() : Prisma::video())
    ->using($name, ['api_key' => $key]);

if ($action === 'submit' && ($argv[4] ?? '') === '--confirm') {
    $options = $type === 'video' ? ['duration' => 5] : [];
    if ($name === 'pixelrouter') {
        $options['max_cost'] = $type === 'video' ? 0.80 : 0.10;
    }
    $job = $client->imagine('A red paper boat floating on a lake', [], $options);
    echo $job->jobId(), PHP_EOL;
} elseif ($action === 'resume' && !empty($argv[4])) {
    $job = $client->resume($argv[4]);
    if (!$job->ready()) {
        echo 'Pending. Retry resume in ', $job->retryAfter(), ' seconds.', PHP_EOL;
        exit;
    }
    $file = $type === 'video' ? 'lake.mp4' : 'lake.image';
    $bytes = $job->first()->binary();
    if (!$bytes || file_put_contents($file, $bytes, LOCK_EX) !== strlen($bytes)) {
        throw new RuntimeException('Could not save the output.');
    }
    echo 'Saved ', $file, PHP_EOL;
} else {
    throw new InvalidArgumentException('Use submit --confirm or resume JOB_ID.');
}
```

For example, to request a PixelDojo image, run `php generate.php pixeldojo image submit --confirm` once. Save the ID printed by the command. Run `php generate.php pixeldojo image resume JOB_ID` with that ID until the image is ready. Substitute `pixelrouter` or `video` as needed. Use a new output directory for each result. A fresh submit can incur another charge. If the connection fails before you get the ID, check your account activity first.

For PixelDojo editing, pass one to five public HTTPS image references as the second argument of the image request. For video, supply a start image and optionally an end image in the media array. Use only images you have permission to send. For example, replace the image submission line with the following.

```php
$reference = \Aimeos\Prisma\Files\Image::fromUrl($yourImageUrl, 'image/jpeg');
$job = $client->imagine('Change the boat to yellow', [$reference], $options);
```
