export type PhotoCredit = {
  subject: string;
  author: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
};

const ccBySa4 = {
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
};

const elinta: PhotoCredit = {
  ...ccBySa4,
  subject: "Elinta",
  author: "Asterious",
  sourceUrl: "https://commons.wikimedia.org/wiki/File:Elinda_beach.jpg",
};

const byzantineMuseum: PhotoCredit = {
  ...ccBySa4,
  subject: "Byzantine Museum",
  author: "Balkanique",
  sourceUrl:
    "https://commons.wikimedia.org/wiki/File:Chios_Byzantine_Museum,_Mecidiye_Mosque,_Chios,_Greece.jpg",
};

/**
 * Photos by others that we may use only with a visible credit, keyed by the
 * image path the pages use. Add the credit here together with the image.
 */
export const photoCredits: Readonly<Record<string, PhotoCredit>> = {
  "/images/beaches/elinta-beach-chios.jpg": elinta,
  "/images/beaches/thumbs/elinta.webp": elinta,
  "/images/museums/375px-Chios_Byzantine_Museum_Mecidiye_Mosque_Chios_Greece-hd.webp": byzantineMuseum,
  "/images/kampos/kambos-mansion-arches-flioukas.webp": {
    ...ccBySa4,
    subject: "Kambos",
    author: "FLIOUKAS",
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent("ΑΡΧΟΝΤΙΚΟ_ΣΤΟΝ_ΚΑΜΠΟ.jpg")}`,
  },
  "/images/kampos/kambos-garden-gate-flioukas.webp": {
    ...ccBySa4,
    subject: "Kambos",
    author: "FLIOUKAS",
    sourceUrl: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent("ΦΘΙΝΟΠΩΡΟ_ΣΤΟΝ_ΚΑΜΠΟ.jpg")}`,
  },
};
