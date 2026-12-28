#!/usr/bin/env bash
# From the source maps in the current directory. Needs ImageMagick 7 & BasisU.
set -eu
out="$(cd "$(dirname "$0")"/../Assets/Textures;pwd)"
export MAGICK_THREAD_LIMIT=3
texture() {
 local id="$1" normal="$2" rough="$3" diffuse="$4" cavity="$5"
 magick "$normal" -channel RG -separate +channel "$rough" -combine -depth 8 "png24:$id-vector.png"
 magick "$diffuse" \( "$cavity" -level 0,100%,2 \) -compose Multiply -composite -depth 8 "png24:$id-dye.png"
}
for m in rock_face brown_planks_03 stone_brick_wall_001;do
 magick "${m}_arm.jpg" -channel G -separate +channel rough.png
 magick "${m}_arm.jpg" -channel R -separate +channel ao.png
 texture "$m" "${m}_nor_gl.jpg" rough.png "${m}_Diffuse.jpg" ao.png
done
texture grass Ground037_1K-JPG_{NormalGL,Roughness,Color,AmbientOcclusion}.jpg
for size in 1024 2048 4096;do
 for key in dye vector;do
   [[ "$size" != 4096 || "$key" != vector ]] || continue
   linear=''; [[ "$key" != vector ]] || linear='-linear'
   magick montage {grass,rock_face,brown_planks_03,stone_brick_wall_001}-$key.png -tile 2x2 -geometry "$((size/2))x$((size/2))!+0+0" -depth 8 "png24:$key-$size.png"
   "${BASISU:-basisu}" -file "$key-$size.png" -ktx2 -mipmap -q 170 -comp_level 1 -max_threads 4 $linear -output_file "$out/$key-$size.ktx2"
 done
done
