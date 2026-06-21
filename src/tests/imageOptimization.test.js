import {
  generateSrcSet,
  ResponsivePicture,
  getNextImageProps,
  computeImgWidth,
  IMAGE_BREAKPOINTS,
  DEFAULT_QUALITY,
} from '../lib/imageOptimization';

describe('Image Optimization Utilities', () => {
  describe('generateSrcSet', () => {
    test('Generates correct srcset string for multiple widths', () => {
      const baseUrl = 'https://example.com/image.jpg';
      const srcSet = generateSrcSet(baseUrl, [320, 640]);

      expect(srcSet).toContain('w=320');
      expect(srcSet).toContain('w=640');
      expect(srcSet).toContain('q=80');
      expect(srcSet).toContain('f=webp');
    });

    test('Handles single width correctly', () => {
      const baseUrl = 'https://example.com/photo.jpg';
      const srcSet = generateSrcSet(baseUrl, [480]);

      expect(srcSet).toBe('https://example.com/photo.jpg?w=480&q=80&f=webp 480w');
    });

    test('Uses default breakpoints when none provided', () => {
      const srcSet = generateSrcSet('test.jpg');
      expect(srcSet).toContain('w=320');
      expect(srcSet).toContain('w=1024');
    });
  });

  describe('ResponsivePicture', () => {
    test('Renders picture element with webp and jpeg sources', () => {
      const { container } = render(<ResponsivePicture src="test.jpg" alt="Test" />);

      const sources = container.querySelectorAll('source');
      expect(sources.length).toBe(2);
      expect(sources[0].getAttribute('type')).toBe('image/webp');
      expect(sources[1].getAttribute('type')).toBe('image/jpeg');
    });

    test('Sets native loading="lazy" by default', () => {
      const { container } = render(<ResponsivePicture src="test.jpg" alt="Test" />);
      const img = container.querySelector('img');

      expect(img.getAttribute('loading')).toBe('lazy');
    });

    test('Sets loading="eager" when priority=true', () => {
      const { container } = render(
        <ResponsivePicture src="hero.jpg" alt="Hero" priority />
      );
      const img = container.querySelector('img');

      expect(img.getAttribute('loading')).toBe('eager');
    });
  });

  describe('getNextImageProps', () => {
    test('Returns priority-enabled props', () => {
      const props = getNextImageProps({
        src: '/img/test.jpg',
        alt: 'Test',
        width: 640,
        height: 480,
        priority: true,
      });

      expect(props.priority).toBe(true);
      expect(props.loading).toBe('eager');
    });

    test('Returns lazy-loaded props by default', () => {
      const props = getNextImageProps({ src: '/img/test.jpg', alt: 'Test', width: 400 });

      expect(props.loading).toBe('lazy');
    });
  });

  describe('computeImgWidth', () => {
    test('Calculates width correctly without DPR', () => {
      expect(computeImgWidth(320)).toBe(320); // default dpr = 1
    });

    test('Calculates width correctly with DPR', () => {
      expect(computeImgWidth(320, 2)).toBe(640); // 2x DPR
    });
  });

  describe('constants', () => {
    test('IMAGE_BREAKPOINTS contains expected values', () => {
      expect(IMAGE_BREAKPOINTS).toEqual([320, 480, 640, 768, 1024, 1280, 1536]);
    });

    test('DEFAULT_QUALITY is 80', () => {
      expect(DEFAULT_QUALITY).toBe(80);
    });
  });
});