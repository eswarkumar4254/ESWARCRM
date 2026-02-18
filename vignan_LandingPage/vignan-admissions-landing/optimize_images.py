import os
from PIL import Image

def optimize_images(directory, max_width=1920, quality=85):
    if not os.path.exists(directory):
        print(f"Directory {directory} not found.")
        return

    # Create backup directory
    backup_dir = os.path.join(os.path.dirname(directory), "images_backup")
    if not os.path.exists(backup_dir):
        os.makedirs(backup_dir)
        print(f"Created backup directory: {backup_dir}")

    files = [f for f in os.listdir(directory) if f.lower().endswith(('.jpg', '.jpeg', '.png'))]
    print(f"Found {len(files)} images to optimize.")

    for filename in files:
        filepath = os.path.join(directory, filename)
        backup_path = os.path.join(backup_dir, filename)

        try:
            with Image.open(filepath) as img:
                original_size = os.path.getsize(filepath) / (1024 * 1024)
                
                # Save backup if not already backed up
                if not os.path.exists(backup_path):
                    img.save(backup_path)

                # Resize if wider than max_width
                if img.width > max_width:
                    ratio = max_width / float(img.width)
                    new_height = int(float(img.height) * float(ratio))
                    img = img.resize((max_width, new_height), Image.Resampling.LANCZOS)
                
                # Save optimized version (overwrite original)
                img.save(filepath, optimize=True, quality=quality)
                
                new_size = os.path.getsize(filepath) / (1024 * 1024)
                print(f"Optimized {filename}: {original_size:.2f}MB -> {new_size:.2f}MB")
        except Exception as e:
            print(f"Error processing {filename}: {e}")

if __name__ == "__main__":
    target_dir = r"c:\Users\vyshn\OneDrive\Desktop\vignan_LandingPage\vignan-admissions-landing\public\images"
    optimize_images(target_dir)
