import uvicorn

from video_dl_server.app import create_app
from video_dl_server.config import Config


def main() -> None:
    config = Config()
    uvicorn.run(create_app(config), host=config.host, port=config.port)


if __name__ == "__main__":
    main()
