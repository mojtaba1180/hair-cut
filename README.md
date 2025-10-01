# AI Haircut Styler 💇‍♂️✨

A modern web application that uses Google's Gemini AI to visualize different haircut styles on your photos.

## Features

- 📸 Upload your photo
- 🤖 AI-powered haircut style generation using Google Gemini
- 🎨 Multiple modern haircut variations
- 💅 Beautiful, responsive UI built with shadcn/ui
- ⚡ Fast and easy to use

## Tech Stack

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Google Gemini AI** - AI image generation
- **Lucide React** - Icons

## Getting Started

### Prerequisites

- Node.js 18+ or later
- pnpm (or npm/yarn)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd hair-cut
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:

Create a `.env.local` file in the root directory and add your Gemini API key:

```bash
GEMINI_API_KEY=your-api-key-here
```

**Note:** Your API key is: `gen-lang-client-0069321313` (replace in production with a valid key)

4. Run the development server:
```bash
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## How to Use

1. **Upload Your Photo**: Click on the upload area and select a photo of yourself or someone else
2. **Customize Prompt** (Optional): Edit the prompt to describe specific haircut styles you want to see
3. **Generate Styles**: Click the "Generate Haircut Styles" button
4. **View Results**: AI will generate multiple haircut style variations for you

## Project Structure

```
hair-cut/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── generate-haircut/
│   │   │       └── route.ts          # API endpoint for Gemini AI
│   │   ├── globals.css               # Global styles & theme
│   │   ├── layout.tsx                # Root layout
│   │   └── page.tsx                  # Main page
│   ├── components/
│   │   └── ui/                       # shadcn UI components
│   └── lib/
│       └── utils.ts                  # Utility functions
├── public/                           # Static assets
├── components.json                   # shadcn config
└── tailwind.config.ts               # Tailwind config
```

## API Endpoint

### POST `/api/generate-haircut`

Generates haircut styles using Gemini AI.

**Request:**
- Method: `POST`
- Content-Type: `multipart/form-data`
- Body:
  - `image`: File (required) - The user's photo
  - `prompt`: String (optional) - Custom prompt for style generation

**Response:**
```json
{
  "results": [
    {
      "type": "image",
      "data": "base64-encoded-image",
      "mimeType": "image/jpeg"
    },
    {
      "type": "text",
      "data": "Description of the haircut style"
    }
  ]
}
```

## Customization

### Changing the AI Model

Edit `src/app/api/generate-haircut/route.ts`:

```typescript
const model = 'gemini-2.5-flash-image-preview'; // Change to your preferred model
```

### Customizing the Default Prompt

Edit the default prompt in `src/app/page.tsx`:

```typescript
const [prompt, setPrompt] = useState('Your custom default prompt here');
```

### Styling

The app uses Tailwind CSS and shadcn/ui. Customize colors in:
- `src/app/globals.css` - Theme variables
- `tailwind.config.ts` - Tailwind configuration

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GEMINI_API_KEY` | Your Google Gemini API key | Yes |

## Building for Production

```bash
pnpm build
pnpm start
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## Support

For issues or questions, please open an issue on GitHub.

---

Made with ❤️ using Next.js and Google Gemini AI