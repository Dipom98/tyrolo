export function buildFfmpegCommand(params: {
  inputFileName: string;
  aspectRatio: string;
  trimStartSec: number;
  trimEndSec: number;
  hasSubtitles: boolean;
}): string {
  const duration = Math.max(1, params.trimEndSec - params.trimStartSec);
  const scaleMap: Record<string, string> = {
    "16:9": "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2",
    "9:16": "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2",
    "1:1": "scale=1080:1080:force_original_aspect_ratio=decrease,pad=1080:1080:(ow-iw)/2:(oh-ih)/2",
    "4:5": "scale=1080:1350:force_original_aspect_ratio=decrease,pad=1080:1350:(ow-iw)/2:(oh-ih)/2",
  };
  const vf = scaleMap[params.aspectRatio] ?? scaleMap["16:9"];
  const subFilter = params.hasSubtitles ? ",subtitles=captions.srt" : "";

  return `ffmpeg -ss ${params.trimStartSec} -t ${duration} -i "${params.inputFileName}" -vf "${vf}${subFilter}" -c:v libx264 -preset fast -c:a aac "export_${params.aspectRatio.replace(":", "x")}.mp4"`;
}
