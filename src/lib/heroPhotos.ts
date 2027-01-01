/**
 * The photo pool for the King of Hues hero's strip (#542): a few photos from every tab that has photos, picked by hand.
 * The hero shows one per tab, picked at random on every visit, tabs in a random order (HeroCarousel's `perGroup`).
 * Each photo's tab comes from its folder under content/ (FOLDER_TO_FACET), and its caption is that tab's name in the
 * facet tree, so it's translated with the tree. To add a photo, add its path below; a new folder needs a line in
 * FOLDER_TO_FACET.
 */
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { facets } from './facets';

const files = import.meta.glob<{ default: ImageMetadata }>(
  [
    '/content/miku/magical-mirai-fukuoka-2024/1-Me-and-my-light-stick-at-the-show.jpg',
    '/content/miku/magical-mirai-osaka-2014/1-Me-with-Miku-and-Rin-cosplayers.jpg',
    '/content/miku/miku-expo-boston-2024/1-Me-with-light-sticks-up-at-Miku-Expo.jpg',
    '/content/miku/miku-expo-chicago-2026/1-Me-waving-from-the-crowd.jpg',
    '/content/miku/mikunopolis-los-angeles-2011/2-Me-between-two-Miku-cosplayers.jpg',
    '/content/fishing/2018-02-03-150305-Ice-fishing-in-my-finest-sweater.jpg',
    '/content/fishing/2022-02-26-125025-Cheers-from-the-ice.jpg',
    '/content/fishing/2022-05-28-133200-Sunfish-and-sunshine.jpg',
    '/content/fishing/2023-02-04-174449-Crappie-selfie.jpg',
    '/content/fishing/2023-02-09-143352-Pressure-ridges-on-Lake-of-the-Woods.jpg',
    '/content/fishing/2023-05-27-Spring-bass-selfie.jpg',
    '/content/camping/finland/2025-08-31-101836-At-the-Illgen-Falls-trail.jpg',
    '/content/camping/finland/2025-08-31-105934-Peace-sign-on-the-trail.jpg',
    '/content/camping/finland/2025-08-31-121945-Resting-on-the-overlook.jpg',
    '/content/camping/finland/2025-08-31-140051-The-lake-from-the-cliffs.jpg',
    '/content/gym/photos/2019.jpg',
    '/content/gym/photos/2021.jpg',
    '/content/gym/photos/2026.jpg',
    '/content/gym/photos/2026_am1.jpg',
    '/content/pets/fluffy/2016-09-04-153957-my-lil-sister.jpg',
    '/content/pets/fluffy/2020-05-19-lazy.jpg',
    '/content/pets/peeta/2023-07-07-khajiit-has-wares-if-you-have-coin.jpg',
    '/content/pets/peeta/2025-05-did-I-undersleep-or-oversleep.jpg',
    '/content/pets/fluffy/2024-12-12-long-nose.jpg',
    '/content/cooking/2013-05-26-145503-Burger-with-ham-and-lettuce.jpg',
    '/content/cooking/2017-09-16-183219-Steak-and-onions-with-black-beans-and-rice.jpg',
    '/content/cooking/2018-07-18-171016-Cheeseburgers-with-pickled-red-onions-and-broccoli.jpg',
    '/content/cooking/2020-09-02-102307-Pork-shoulder-with-its-rub.jpg',
    '/content/cooking/2025-06-01-170651-Chicken-breasts-on-the-grill.jpg',
    '/content/painting/IMG_0075.JPG',
    '/content/painting/IMG_1850.JPG',
    '/content/painting/IMG_1976.JPG',
    '/content/painting/IMG_2060.JPG',
    '/content/painting/IMG_2085.JPG',
    '/content/photography/03-Sky-and-light/2012-01-06-075826-Wingtips-at-sunrise.jpg',
    '/content/photography/03-Sky-and-light/2024-05-25-180404-Same-cloud-closer.jpg',
    '/content/photography/04-Lines-and-depth/2024-06-23-191217-Summer-path-and-sun-flare.jpg',
    '/content/photography/05-Seasons/2024-10-20-135614-Red-maple.jpg',
    '/content/photography/06-Shores/2011-02-18-124604-Paraglider-over-the-beach.jpg',
    '/content/travel/north-america/us-united-states/ca-california/PXL_20231111_184308044.jpg',
    '/content/travel/asia/my-malaysia/PXL_20230801_103257775.jpg',
    '/content/travel/asia/hk-hong-kong/IMG_4324.JPG',
    '/content/travel/asia/jp-japan/40-fukuoka/IMG_20240817_185542_446.jpg',
    '/content/travel/south-america/br-brazil/sp-sao-paulo/IMG_20231130_091523_439.jpg',
    '/content/travel/asia/vn-vietnam/dn-da-nang/PXL_20261011_053136620.jpg',
    '/content/churrasco/pope-deo.jpg',
    '/content/churrasco/steps/step-2.jpg',
    '/content/churrasco/steps/step-4.jpg',
    '/content/churrasco/steps/step-8.jpg',
    '/content/cycling/mountain-biking/2026-07-04-161434-lining-up-for-the-chairlift.jpg',
    '/content/cycling/mountain-biking/2026-07-04-161623-riding-the-chairlift-up.jpg',
    '/content/dnd/arragoa/1.jpg',
    '/content/dnd/solen-zara/1.jpg',
    '/content/family/header/familyHeader_1.jpg',
    '/content/family/header/familyHeader_2.jpg',
    '/content/family/inline/familySpaceSelfie.jpg',
    '/content/pm/2023-03-20-sticky-note-madness.jpg',
    '/content/tattoos/chest/chest.jpg',
    '/content/tattoos/left-forearm/left-forearm.jpg',
    '/content/tattoos/right-forearm/right-forearm.jpg',
    '/content/boardgames/Firefly-The-Game/2025-01-25-182601-The-whole-verse-laid-out-on-a-long-table.jpg',
    '/content/boardgames/Firefly-The-Game/2025-01-25-235424-Fanning-out-a-hand-of-cards.jpg',
    '/content/boardgames/Return-to-Dark-Tower/2026-06-28-123340-The-box.jpg',
    '/content/boardgames/Twilight-Imperium/2026-09-05-145743-The-galaxy-mid--game.jpg',
    '/content/cardgames/Dominion/2026-08-22-193410-Dominion,-Intrigue-and-Prosperity-boxes.jpg',
    '/content/cardgames/Dominion/2026-08-22-195922-A-hand-of-action-cards.jpg',
    '/content/cardgames/Dominion/2026-08-22-200555-A-hand-worth-a-Province.jpg',
  ],
  { eager: true },
);

/** content/<folder>/ → the facet it belongs to, where the names differ. */
const FOLDER_TO_FACET: Record<string, string> = {
  cycling: 'movement',
  gym: 'movement',
  photography: 'photographer',
  tattoos: 'tattoo',
  travel: 'traveler',
};

/** The pool, ready for HeroCarousel: each photo cut to 300 × 380 (twice the card on desktop), grouped by facet and opening its tab. */
export async function heroPool(): Promise<{ src: string; caption: string; group: string; href: string }[]> {
  return Promise.all(
    Object.entries(files).map(async ([path, mod]) => {
      const folder = path.split('/')[2];
      const id = FOLDER_TO_FACET[folder] ?? folder;
      const facet = facets.find((f) => f.id === id);
      if (!facet)
        throw new Error(
          `heroPhotos: ${path} is in content/${folder}/, which matches no facet (add it to FOLDER_TO_FACET)`,
        );
      const img = await getImage({
        src: mod.default,
        width: 300,
        height: 380,
        fit: 'cover',
        position: 'top',
        format: 'webp',
        quality: 72,
      });
      return { src: img.src, caption: facet.label, group: id, href: `#${id}` };
    }),
  );
}
