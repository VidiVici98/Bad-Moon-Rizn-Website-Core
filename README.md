## To Do
- Fix hoodie component color glitch
- Related items
- Import designs
- Dynamic product description?
- Square payment handling



## To Edit Product Details:
1. Navigate to /data folder.
2. Open **colors.json** to tweak apparel color options, or **designs.json** for design overlays.
3. Each option will have multiple assigned attributes (data-name, data-color, image, title, etc) which correspond to the displayed result.
- ***data-name*** = the unique identifier for the option used for the back-end only. *Cannot contain spaces, hyphens and underscores are allowed.*
- ***data-color*** = the hex code for the garment color.
- ***image*** = the file name of the design image (must include transparent background and ideally should be a .webp format to optimize file size).
- ***title*** = the text shown on hover, or read aloud by a screen reader. *Unlike ***data-name***, spaces are allowed.*
- ***related*** = which designs (data-name) should be recommended to the user when selected.
