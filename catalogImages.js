// Verified product-photo manifest. Each entry is a different Pexels photo ID.
// The first 100 entries are used by premium-1 through premium-100; entries
// 101-104 are reserved for deterministic API-failure fallbacks.
const verifiedFashionPhotos = [
  // T-shirts (15)
  11735074, 18739741, 8225750, 9985771, 9225880, 21849352, 5995816, 4646580,
  32963961, 40941965, 8089961, 32963962, 2451200, 8672062, 9007809,
  // Shirts (15)
  5697197, 6214300, 8684827, 6616649, 5329442, 4880403, 12975963, 8559995,
  23496711, 34928792, 23496703, 6070058, 4880411, 5253873, 10529038,
  // Jeans (15)
  10133278, 10133273, 16390573, 1365363, 17720474, 4546763, 10133275, 19203164,
  14840593, 6764133, 4109757, 36195132, 34851014, 10216024, 1082526,
  // Hoodies (15)
  6551385, 7236120, 41345126, 15564085, 30257619, 5319493, 5785893, 11340657,
  1634839, 30257616, 35762583, 5319513, 5840463, 5257644, 19359151,
  // Jackets (15)
  35145903, 7880265, 9929125, 11160570, 9929113, 19084527, 7270003, 7446932,
  5793013, 31190504, 30627642, 11218619, 40293517, 19736559, 20100622,
  // American casual and streetwear (15)
  6627004, 16966391, 2897529, 15880276, 15869823, 28452448, 37050983, 15870230,
  15870282, 11673062, 15396619, 27721747, 8126596, 16453877, 16238583,
  // Sneakers (14; ten used by premium products and four by fallbacks)
  1027130, 8117154, 11962269, 12739976, 13560373, 31172682, 13450843, 15229823,
  31064307, 5037306, 27196457, 11919823, 4901935, 3375910
];

const fashionPhotoUrl = photoId =>
  `https://images.pexels.com/photos/${photoId}/pexels-photo-${photoId}.jpeg?auto=compress&cs=tinysrgb&w=600&h=800&fit=crop`;

const verifiedPhotoUrls = verifiedFashionPhotos.map(fashionPhotoUrl);

function createFashionImage(index) {
  return verifiedPhotoUrls[index];
}

export { verifiedFashionPhotos, verifiedPhotoUrls, fashionPhotoUrl, createFashionImage };
