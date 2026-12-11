export interface ParkPhoto {
  src: string;
  alt: string;
  objectPosition?: string;
  author: string;
  source: string;
  license: { name: string; url: string };
}

type ParkGallery = readonly [ParkPhoto, ParkPhoto, ...ParkPhoto[]];

const attributionShareAlike = {
  name: "CC BY-SA 4.0",
  url: "https://creativecommons.org/licenses/by-sa/4.0/",
};
const publicDomainDedication = {
  name: "CC0 1.0",
  url: "https://creativecommons.org/publicdomain/zero/1.0/",
};

export const parkPhotoGalleries: Partial<Record<string, ParkGallery>> = {
  "millenium-park": [
    {
      src: "/images/galleries/millennium-park-2019.webp",
      alt: "Winding garden paths and an open lawn at Millennium Park",
      author: "Kritzolina",
      source: "https://commons.wikimedia.org/wiki/File:Abuja_Millennium_Park_2019_01.jpg",
      license: attributionShareAlike,
    },
    {
      src: "/images/galleries/millennium-park-greenery.webp",
      alt: "Low hedges and a white canopy beside a stone-lined channel at Millennium Park",
      author: "Mr Trinity001",
      source: "https://commons.wikimedia.org/wiki/File:Millenium_park_Abuja.jpg",
      license: publicDomainDedication,
    },
    {
      src: "/images/galleries/millennium-park-sunset.webp",
      alt: "Sunset over the lawns and walking paths at Millennium Park",
      author: "Fawaz.tairou",
      source: "https://commons.wikimedia.org/wiki/File:Sunset_in_Millennium_park_-_Abuja.jpg",
      license: attributionShareAlike,
    },
  ],
  "jabi-lake-garden": [
    {
      src: "/images/galleries/jabi-lake-aerial.webp",
      alt: "A curved path on a green peninsula seen from above Jabi Lake",
      author: "David Nkwa (Nkwafilms)",
      source: "https://commons.wikimedia.org/wiki/File:An_aerial_view_of_Jabi_Lake_Abuja_Nigeria.jpg",
      license: attributionShareAlike,
    },
    {
      src: "/images/galleries/jabi-lake-shore.webp",
      alt: "A shaded grove of palms and other trees on the shore of Jabi Lake",
      objectPosition: "center bottom",
      author: "Turizimpressions",
      source: "https://commons.wikimedia.org/wiki/File:A_view_of_Jabi_lake.jpg",
      license: attributionShareAlike,
    },
    {
      src: "/images/galleries/jabi-lake-sunset.webp",
      alt: "The setting sun reflected across Jabi Lake",
      author: "Okolo Chukwudi Felix",
      source: "https://commons.wikimedia.org/wiki/File:Sunset_View_at_Jabi_Lake,_Abuja.jpg",
      license: attributionShareAlike,
    },
  ],
};
