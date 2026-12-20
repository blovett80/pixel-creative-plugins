// Presets are suggestions. Choosing one never opens a site or transmits data.
const workflows = [
  ['Original', '1:1', '', 'Keep the provider’s original file.'],
  ['Shopify · product', '1:1', 'Product media', 'Open Products, choose a product and use Media. Confirm product accuracy before publishing.', 'Studio product photograph with a neutral background and generous margins'],
  ['Akeneo · catalog', '1:1', 'Image attribute', 'Open a product image attribute for the intended locale. Use the SKU in the filename.', 'Centered front view on seamless white with consistent catalog lighting'],
  ['Pimcore · asset', '1:1', 'Assets', 'Choose a destination folder in Assets. Upload the saved file if the uploader opens a separate frame.', 'Clean catalog still with a soft contact shadow and even light'],
  ['Strapi · cover', '16:9', 'Media Library', 'Choose Add new assets or use the local CMS plugin for direct library access.', 'Editorial feature image with the subject near the center and no text'],
  ['Directus · cover', '16:9', 'Files', 'Open the file upload control or use the local CMS module.', 'Wide editorial crop with room around the focal point'],
  ['Ghost · feature', '16:9', 'Feature image', 'Use the post editor’s feature image control. Review alt text and caption.', 'Wide editorial header with one clear focal point, no lettering'],
  ['Postiz · portrait', '9:16', 'Composer', 'Open the composer and choose a media attachment. Check the channel crop before scheduling.', 'Vertical composition with the subject in the central safe area'],
  ['Mixpost · post', '1:1', 'Composer', 'Open the composer’s media library. Verify the destination accounts before scheduling.', 'Square social graphic with a clear silhouette and simple background'],
  ['Printful · artwork', '1:1', 'Design file', 'Open the design file picker. Check the product template, transparency and resolution manually.', 'Centered standalone artwork with crisp edges, no mockup or text'],
  ['Printify · artwork', '1:1', 'Design file', 'Choose an artwork upload in the product creator. Confirm dimensions and print quality before publishing.', 'Bold centered graphic for print with generous margins, no garment mockup'],
  ['Property listing · concept', '16:9', 'Listing photos', 'Label generated concepts clearly. Do not represent a generated room as an actual property photo.', 'Concept illustration of an interior, wide natural perspective, daylight'],
  ['Mautic · campaign', '16:9', 'Email media', 'Choose a media file in your email builder. Check file size and add alternative text.', 'Wide campaign header with uncluttered negative space, no text'],
  ['WordPress · featured', '16:9', 'Media Library', 'Open Upload files or use Media → Generate image with the native plugin.', 'Editorial landscape crop, subject centered, no lettering'],
  ['WooCommerce · gallery', '1:1', 'Product gallery', 'Open Product gallery or use the native plugin in the classic product editor.', 'Product detail on a neutral background with soft studio lighting']
];
