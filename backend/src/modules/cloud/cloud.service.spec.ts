import { Test, TestingModule } from '@nestjs/testing';
import { CloudProvider } from '@/modules/cloud/providers/cloud.provider';
import { CloudService } from '@/modules/cloud/cloud.service';

describe('CloudService', () => {
  let service: CloudService;

  const uploadStreamMock = jest.fn();
  const destroyMock = jest.fn();

  const mockCloudProvider = {
    cloud: {
      uploader: {
        upload_stream: uploadStreamMock,
        destroy: destroyMock,
      },
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CloudService,
        {
          provide: CloudProvider,
          useValue: mockCloudProvider,
        },
      ],
    }).compile();

    service = module.get(CloudService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('uploadImage', () => {
    it('should upload image successfully', async () => {
      const file = {
        buffer: Buffer.from('fake-image'),
      } as Express.Multer.File;

      uploadStreamMock.mockImplementation(
        (_options, callback) => {
          return {
            end: () => {
              callback(null, {
                secure_url: 'https://cloud/image.png',
                public_id: 'image-id',
              });
            },
          };
        },
      );

      const result = await service.uploadImage(file, 'uploads');

      expect(uploadStreamMock).toHaveBeenCalledWith(
        { folder: 'uploads', resource_type: 'image' },
        expect.any(Function),
      );

      expect(result).toEqual({
        url: 'https://cloud/image.png',
        id: 'image-id',
      });
    });

    it('should throw error if upload fails', async () => {
      const file = {
        buffer: Buffer.from('fake-image'),
      } as Express.Multer.File;

      uploadStreamMock.mockImplementation(
        (_options, callback) => {
          return {
            end: () => {
              callback(new Error('Upload failed'), null);
            },
          };
        },
      );

      await expect(service.uploadImage(file)).rejects.toThrow(
        'Upload failed',
      );
    });
  });

  describe('deleteImage', () => {
    it('should delete image successfully', async () => {
      destroyMock.mockResolvedValue({ result: 'ok' });

      const result = await service.deleteImage('public-id');

      expect(destroyMock).toHaveBeenCalledWith('public-id');
      expect(result).toEqual({ result: 'ok' });
    });
  });
});
