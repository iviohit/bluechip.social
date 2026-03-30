import os
import re

logos = [
    "Vivo.png", "amazon.png", "audible.png", "bajaj_electricals.png", "bumble.png", 
    "citibank.png", "coca_cola.png", "fanta.png", "flipkart.png", "gates_foundation.png", 
    "google.png", "harper_collins.png", "jiohotstar.png", "johnsons_baby.png", 
    "loreal_paris.png", "mg_motors.png", "nestle.png", "netflix.png", "nivea.png", 
    "nykaa.png", "panasonic.png", "sony.png", "swiggy.png", "tanishq.png", "titan.png", 
    "warner_music.png"
]

img_tags = ""
for set_num in [1, 2]:
    img_tags += f"                    <!-- Set {set_num} -->\n"
    for l in logos:
        alt_name = l.replace('.png', '').replace('_', ' ').title()
        img_tags += f'                    <img src="./assets/logos/{l}" alt="{alt_name}" class="h-7 md:h-8 object-contain grayscale opacity-[0.35] hover:grayscale-0 hover:opacity-100 transition-all duration-300 cursor-pointer">\n'

new_marquee = f"""        <!-- Brand Marquee Section -->
        <section class="w-full py-8 overflow-hidden relative border-y border-white/[0.03] bg-gradient-to-r from-premiumDark via-[#151520] to-premiumDark z-20">
            <div class="max-w-7xl mx-auto px-6 mb-8 text-center md:text-left">
                <p class="text-[10px] uppercase tracking-widest text-[#555] font-medium reveal-text">Brands that we’ve worked on behind the scenes:</p>
            </div>
            
            <div class="relative w-full flex overflow-hidden reveal-text" style="transition-delay: 200ms;">
                <!-- Fade Gradients -->
                <div class="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-premiumDark to-transparent z-10 pointer-events-none"></div>
                <div class="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-premiumDark to-transparent z-10 pointer-events-none"></div>
                
                <!-- Infinite Translating Track -->
                <div class="flex items-center gap-10 sm:gap-16 animate-[marqueeTrack_80s_linear_infinite] whitespace-nowrap min-w-max px-12 marquee-track">
{img_tags.rstrip()}
                </div>
            </div>
        </section>"""

fp = '/Users/mohit/WSAG/index.html'
with open(fp, 'r') as f:
    text = f.read()

# Replace the specific outer section exactly
pattern = re.compile(r'        <!-- Brand Marquee Section -->\n        <section.*?    </section>', re.DOTALL)
new_text = pattern.sub(new_marquee, text)

with open(fp, 'w') as f:
    f.write(new_text)

print("Marquee updated.")
