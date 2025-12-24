import Image from "next/image";
import { Button } from "@/components/ui/button";
import type { VideoProject, Scene, StyleOptions } from "@/types";

interface ReviewConfirmationProps {
  project: VideoProject;
  script: string;
  scenes: Scene[];
  styles: StyleOptions;
  onConfirm: () => Promise<void>;
  onBack: () => void;
}

export function ReviewConfirmation({
  project,
  script,
  scenes,
  styles,
  onConfirm,
  onBack,
}: ReviewConfirmationProps) {
  const formatStyleName = (value: string) => {
    return value
      .split(/[-_]/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Map aspect ratio to Tailwind classes
  const getAspectRatioClass = (ratio: string) => {
    switch (ratio) {
      case "16:9":
        return "aspect-video"; // 16:9
      case "9:16":
        return "aspect-[9/16]"; // 9:16 (vertical)
      case "1:1":
        return "aspect-square"; // 1:1
      case "4:3":
        return "aspect-[4/3]"; // 4:3
      case "3:4":
        return "aspect-[3/4]"; // 3:4
      default:
        return "aspect-video";
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-white drop-shadow-lg mb-2">Review & Confirm</h2>
        <p className="text-white/90 drop-shadow">Review all settings before generating your video</p>
      </div>

      {/* Video Info */}
      <div className="card-enhanced rounded-xl p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">📹 Source Video</h3>
        <div className="flex items-start gap-4">
          {project.video_thumbnail && (
            <div className="relative w-40 h-24">
              <Image
                src={project.video_thumbnail}
                alt={project.video_title || "Video"}
                fill
                className="object-cover rounded-lg border-2 border-purple-300 shadow-lg"
                sizes="160px"
              />
            </div>
          )}
          <div className="flex-1">
            <h4 className="font-bold text-lg text-gray-900 mb-1 line-clamp-2">
              {project.video_title || "Untitled"}
            </h4>
            <p className="text-sm text-gray-600 mb-2">
              Platform: <span className="text-cyan-600 font-semibold capitalize">{project.platform}</span>
            </p>
            {project.video_duration && (
              <p className="text-sm text-gray-600">
                Duration: <span className="text-gray-900">{project.video_duration}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Style Settings */}
      <div className="card-enhanced rounded-xl p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">🎨 Video Settings</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-600 mb-1">Aspect Ratio</p>
            <p className="text-gray-900 font-semibold">{styles.aspectRatio}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Image Style</p>
            <p className="text-gray-900 font-semibold">{formatStyleName(styles.imageStyle)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Voiceover</p>
            <p className="text-gray-900 font-semibold">{formatStyleName(styles.voiceoverStyle)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Music</p>
            <p className="text-gray-900 font-semibold">{formatStyleName(styles.music)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Caption Style</p>
            <p className="text-gray-900 font-semibold">{formatStyleName(styles.captionStyle)}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600 mb-1">Caption Position</p>
            <p className="text-gray-900 font-semibold">{formatStyleName(styles.captionPosition)}</p>
          </div>
        </div>
      </div>

      {/* Script Preview */}
      <div className="card-enhanced rounded-xl p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-4">📝 Script</h3>
        <div className="bg-gray-50 rounded-lg p-4 max-h-[300px] overflow-y-auto border border-gray-200">
          <p className="text-gray-700 whitespace-pre-wrap leading-relaxed text-sm">
            {script}
          </p>
        </div>
      </div>

      {/* Scenes Preview */}
      {scenes && scenes.length > 0 && (
        <div className="card-enhanced rounded-xl p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">🎬 Scenes ({scenes.length})</h3>
          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {scenes.map((scene, index) => (
              <div key={scene.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex gap-4">
                  {/* Scene Image */}
                  {scene.imageUrl && (
                    <div className="flex-shrink-0">
                      <div className={`${getAspectRatioClass(styles.aspectRatio)} w-48 relative`}>
                        <Image
                          src={scene.imageUrl}
                          alt={`Scene ${index + 1}`}
                          fill
                          className="object-cover rounded-lg border-2 border-purple-200"
                          sizes="192px"
                        />
                      </div>
                    </div>
                  )}
                  
                  {/* Scene Details */}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-gray-900">
                        Scene {index + 1}
                      </h4>
                      <span className="text-xs text-cyan-600 font-bold bg-cyan-100 px-2 py-1 rounded-full">
                        {scene.duration}s
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2 line-clamp-2">
                      {scene.description}
                    </p>
                    <div className="flex gap-2 text-xs flex-wrap">
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded">
                        {scene.movement}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <Button
          variant="outline"
          onClick={onBack}
          className="btn-secondary flex-1 py-6 text-base"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Styles
        </Button>
        <Button
          onClick={onConfirm}
          className="btn-primary flex-1 py-6 text-base font-bold"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Generate Video
        </Button>
      </div>
    </div>
  );
}